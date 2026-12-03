// =====================================================================
// Sauvegarde Supabase du portfolio : TOUTES les tables + TOUS les fichiers du stockage.
//
// Utilisation (dans le terminal, à la racine du projet) :
//   node scripts/sauvegarde-supabase.mjs "<dossier de destination>"
//
// - LECTURE SEULE : aucune donnée n'est modifiée ni supprimée dans Supabase.
// - Connexion avec le compte administrateur : l'e-mail et le mot de passe sont tapés dans le terminal
//   (le mot de passe ne s'affiche pas), utilisés une seule fois, jamais enregistrés.
// - Seules les valeurs PUBLIQUES de .env.local sont lues (adresse du projet et clé publique).
//   La clé « service_role » n'est jamais utilisée.
// - La sauvegarde contient des données personnelles (messages, e-mails) : ne JAMAIS la mettre sur GitHub.
// =====================================================================

import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join, dirname } from "node:path";
import { execSync } from "node:child_process";
import readline from "node:readline";
import { createClient } from "@supabase/supabase-js";

// Les 18 tables du projet (migrations du dossier supabase/migrations)
const TABLES = [
  "profil", "apparence", "seo", "sections", "centres_interet", "langues",
  "categories_competences", "competences", "projets", "projet_etapes", "projet_images",
  "experiences", "liens_sociaux", "messages", "maintenance", "visites", "ressources", "certifications",
];
const BUCKETS = ["medias", "documents", "ressources", "attestations"];
const PAGE = 1000;

function readEnvLocal(text) {
  const values = {};
  for (const line of text.split(/\r?\n/)) {
    const match = line.match(/^(NEXT_PUBLIC_SUPABASE_URL|NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY)=(.*)$/);
    if (match) values[match[1]] = match[2].trim().replace(/^["']|["']$/g, "");
  }
  return values;
}

// Saisie dans le terminal ; « hidden » : les caractères tapés ne s'affichent pas
function ask(question, hidden = false) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    if (hidden) {
      rl._writeToOutput = (text) => {
        if (text.includes(question)) rl.output.write(text);
      };
    }
    rl.question(question, (answer) => {
      rl.close();
      if (hidden) process.stdout.write("\n");
      resolve(answer.trim());
    });
  });
}

const sha256 = (buffer) => createHash("sha256").update(buffer).digest("hex");
const stamp = () => {
  const d = new Date();
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}_${p(d.getHours())}h${p(d.getMinutes())}`;
};

async function listAllFiles(supabase, bucket, prefix = "") {
  const files = [];
  for (let offset = 0; ; offset += PAGE) {
    const { data, error } = await supabase.storage.from(bucket).list(prefix, { limit: PAGE, offset, sortBy: { column: "name", order: "asc" } });
    if (error) throw new Error(`Liste du bucket « ${bucket} » impossible : ${error.message}`);
    for (const item of data) {
      const path = prefix ? `${prefix}/${item.name}` : item.name;
      if (item.id === null) files.push(...(await listAllFiles(supabase, bucket, path))); // dossier
      else files.push({ path, size: item.metadata?.size ?? null, type: item.metadata?.mimetype ?? null });
    }
    if (data.length < PAGE) break;
  }
  return files;
}

async function main() {
  const destinationRoot = process.argv[2];
  if (!destinationRoot) {
    console.error('Indiquez le dossier de destination : node scripts/sauvegarde-supabase.mjs "C:\\...\\Sauvegardes"');
    process.exit(1);
  }

  const env = readEnvLocal(await readFile(".env.local", "utf8"));
  if (!env.NEXT_PUBLIC_SUPABASE_URL || !env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) {
    console.error("Adresse ou clé publique Supabase absente de .env.local.");
    process.exit(1);
  }
  const supabase = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  console.log("\nSauvegarde Supabase du portfolio (lecture seule)\n");
  const email = await ask("E-mail du compte administrateur : ");
  const password = await ask("Mot de passe (il ne s'affiche pas) : ", true);
  const { data: session, error: loginError } = await supabase.auth.signInWithPassword({ email, password });
  if (loginError || !session.user) {
    console.error("Connexion refusée : vérifiez l'e-mail et le mot de passe.");
    process.exit(1);
  }
  if (session.user.app_metadata?.role !== "admin") {
    console.error("Ce compte n'a pas le rôle administrateur : sauvegarde impossible.");
    await supabase.auth.signOut({ scope: "local" });
    process.exit(1);
  }
  console.log("Connexion administrateur réussie.\n");

  const folder = join(destinationRoot, `supabase-${stamp()}`);
  await mkdir(join(folder, "tables"), { recursive: true });
  const manifest = {
    date: new Date().toISOString(),
    projetSupabase: new URL(env.NEXT_PUBLIC_SUPABASE_URL).hostname.split(".")[0],
    commitGit: (() => {
      try {
        return execSync("git rev-parse HEAD", { encoding: "utf8" }).trim();
      } catch {
        return null;
      }
    })(),
    tables: {},
    buckets: {},
    erreurs: [],
  };

  // 1. Tables
  for (const table of TABLES) {
    const rows = [];
    try {
      for (let from = 0; ; from += PAGE) {
        const { data, error } = await supabase.from(table).select("*").range(from, from + PAGE - 1);
        if (error) throw new Error(error.message);
        rows.push(...data);
        if (data.length < PAGE) break;
      }
      const json = JSON.stringify(rows, null, 2);
      await writeFile(join(folder, "tables", `${table}.json`), json, "utf8");
      manifest.tables[table] = { lignes: rows.length, sha256: sha256(Buffer.from(json, "utf8")) };
      console.log(`  Table ${table.padEnd(24)} ${rows.length} ligne(s)`);
    } catch (error) {
      manifest.erreurs.push(`Table ${table} : ${error.message}`);
      console.error(`  Table ${table} : ÉCHEC (${error.message})`);
    }
  }

  // 2. Fichiers du stockage (y compris les buckets privés, lisibles par l'administratrice)
  console.log("");
  for (const bucket of BUCKETS) {
    let total = 0;
    const saved = [];
    try {
      const files = await listAllFiles(supabase, bucket);
      for (const file of files) {
        const { data, error } = await supabase.storage.from(bucket).download(file.path);
        if (error) {
          manifest.erreurs.push(`Fichier ${bucket}/${file.path} : ${error.message}`);
          continue;
        }
        const buffer = Buffer.from(await data.arrayBuffer());
        const target = join(folder, "fichiers", bucket, ...file.path.split("/"));
        await mkdir(dirname(target), { recursive: true });
        await writeFile(target, buffer);
        total += buffer.length;
        saved.push({ chemin: file.path, octets: buffer.length, type: file.type, sha256: sha256(buffer) });
      }
      manifest.buckets[bucket] = { fichiers: saved.length, octets: total, liste: saved };
      console.log(`  Bucket ${bucket.padEnd(14)} ${saved.length} fichier(s), ${(total / 1024 / 1024).toFixed(2)} Mo`);
    } catch (error) {
      manifest.erreurs.push(`Bucket ${bucket} : ${error.message}`);
      console.error(`  Bucket ${bucket} : ÉCHEC (${error.message})`);
    }
  }

  await writeFile(join(folder, "manifeste.json"), JSON.stringify(manifest, null, 2), "utf8");
  await supabase.auth.signOut({ scope: "local" }); // ferme seulement la session de ce script

  console.log(`\nSauvegarde terminée : ${folder}`);
  console.log(manifest.erreurs.length ? `ATTENTION : ${manifest.erreurs.length} erreur(s), voir manifeste.json` : "Aucune erreur.");
  process.exit(manifest.erreurs.length ? 2 : 0);
}

main().catch((error) => {
  console.error("Sauvegarde interrompue :", error.message);
  process.exit(1);
});
