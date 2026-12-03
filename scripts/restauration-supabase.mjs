// =====================================================================
// Restauration d'une sauvegarde Supabase du portfolio VERS UN NOUVEAU PROJET Supabase.
//
// Le script refuse toujours de viser le projet de production (adresse lue dans .env.local).
// Il ne supprime rien dans la base actuelle.
//
// Étape 1 — préparer le fichier SQL des données (aucune connexion) :
//   node scripts/restauration-supabase.mjs sql "<dossier de sauvegarde>" "<adresse du NOUVEAU projet>"
//   → crée « restauration-donnees.sql » DANS le dossier de sauvegarde (jamais dans le dépôt :
//     il contient des données personnelles). Il s'exécute dans le SQL Editor du nouveau projet.
//     Il s'arrête tout seul si le projet contient déjà un profil (protection contre une mauvaise cible).
//
// Étape 2 — renvoyer les fichiers dans le stockage du nouveau projet (connexion admin du NOUVEAU projet) :
//   node scripts/restauration-supabase.mjs fichiers "<dossier de sauvegarde>" "<adresse du NOUVEAU projet>" "<clé publique OU chemin du .env.local du NOUVEAU projet>"
//
// Voir docs/restauration.md pour la procédure complète.
// =====================================================================

import { readdir, readFile, writeFile } from "node:fs/promises";
import { join, relative, sep } from "node:path";
import readline from "node:readline";
import { createClient } from "@supabase/supabase-js";

// Ordre d'insertion : une table « parente » avant les tables qui y font référence
const TABLES = [
  "profil", "apparence", "seo", "sections", "centres_interet", "langues",
  "categories_competences", "competences", "projets", "projet_etapes", "projet_images",
  "experiences", "liens_sociaux", "messages", "maintenance", "visites", "ressources", "certifications",
];
// Tables à identifiant automatique : le compteur doit repartir après le plus grand identifiant restauré
const IDENTITY_TABLES = [
  "sections", "centres_interet", "langues", "categories_competences", "competences", "projet_etapes",
  "projet_images", "experiences", "liens_sociaux", "messages", "visites", "ressources", "certifications",
];
const BUCKETS = ["medias", "documents", "ressources", "attestations"];

function fail(message) {
  console.error(`\n${message}\n`);
  process.exit(1);
}

async function productionHost() {
  try {
    const text = await readFile(".env.local", "utf8");
    const match = text.match(/^NEXT_PUBLIC_SUPABASE_URL=(.*)$/m);
    return match ? new URL(match[1].trim().replace(/^["']|["']$/g, "")).hostname : null;
  } catch {
    return null;
  }
}

// Vérifie l'adresse du nouveau projet et refuse la production
async function checkTarget(url) {
  let host;
  try {
    host = new URL(url).hostname;
  } catch {
    fail("Adresse du nouveau projet invalide (exemple : https://abcdefgh.supabase.co).");
  }
  if (!host.endsWith(".supabase.co")) fail("L'adresse doit être celle d'un projet Supabase (…supabase.co).");
  const production = await productionHost();
  if (!production) fail("Impossible de lire l'adresse de production dans .env.local : restauration refusée par prudence.");
  if (host === production) fail("REFUSÉ : cette adresse est celle du projet de PRODUCTION. La restauration se fait uniquement vers un nouveau projet.");
  return { host, production };
}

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

// --- Étape 1 : fichier SQL ---------------------------------------------------
async function buildSql(backupFolder, targetUrl) {
  const { host, production } = await checkTarget(targetUrl);
  const manifest = JSON.parse(await readFile(join(backupFolder, "manifeste.json"), "utf8"));
  if (manifest.erreurs?.length) fail("Cette sauvegarde contient des erreurs (voir manifeste.json) : choisissez une sauvegarde complète.");

  const lines = [
    "-- =====================================================================",
    `-- Restauration des données du portfolio (sauvegarde du ${manifest.date}, commit ${manifest.commitGit ?? "inconnu"})`,
    `-- Projet cible : ${host}`,
    "-- À exécuter dans le SQL Editor du NOUVEAU projet, APRÈS les 3 fichiers de migration (sans seed.sql).",
    "-- Tout est dans une transaction : en cas d'erreur, rien n'est enregistré.",
    "-- =====================================================================",
    "",
    "begin;",
    "",
    "-- Protection : arrêt immédiat si ce projet contient déjà un profil (mauvaise cible, ou seed.sql déjà exécuté)",
    "do $garde$ begin",
    "  if exists (select 1 from public.profil) then",
    "    raise exception 'Ce projet contient déjà des données : restauration annulée, rien n''a été modifié.';",
    "  end if;",
    "end $garde$;",
    "",
    "-- Lignes créées automatiquement par les migrations : remplacées par celles de la sauvegarde",
    "delete from public.maintenance;",
    "delete from public.sections;",
    "",
  ];

  for (const table of TABLES) {
    const raw = await readFile(join(backupFolder, "tables", `${table}.json`), "utf8");
    // Les adresses des fichiers pointent vers l'ancien projet : on les fait pointer vers le nouveau
    const json = raw.split(production).join(host);
    const rows = JSON.parse(json);
    if (rows.length === 0) {
      lines.push(`-- ${table} : aucune ligne`, "");
      continue;
    }
    if (json.includes("$donnees$")) fail(`Contenu inattendu dans la table ${table} : génération annulée.`);
    const overriding = IDENTITY_TABLES.includes(table) ? " overriding system value" : "";
    lines.push(
      `-- ${table} : ${rows.length} ligne(s)`,
      `insert into public.${table}${overriding}`,
      `select * from json_populate_recordset(null::public.${table}, $donnees$${JSON.stringify(rows)}$donnees$);`,
      "",
    );
  }

  lines.push("-- Les compteurs d'identifiants repartent après les identifiants restaurés");
  for (const table of IDENTITY_TABLES) {
    lines.push(
      `select setval(pg_get_serial_sequence('public.${table}', 'id'), coalesce((select max(id) from public.${table}), 0) + 1, false);`,
    );
  }
  lines.push("", "commit;", "", "-- Vérification : nombre de lignes par table");
  lines.push(TABLES.map((t) => `select '${t}' as table_restauree, count(*) as lignes from public.${t}`).join("\nunion all\n") + ";", "");

  const output = join(backupFolder, "restauration-donnees.sql");
  await writeFile(output, lines.join("\n"), "utf8");
  console.log(`\nFichier créé : ${output}`);
  console.log(`Adresses des fichiers réécrites : ${production} → ${host}`);
  console.log("Il contient des données personnelles : ne le mettez jamais sur GitHub.\n");
}

// --- Étape 2 : fichiers du stockage ------------------------------------------
async function listLocalFiles(folder) {
  const entries = await readdir(folder, { withFileTypes: true, recursive: true }).catch(() => []);
  return entries.filter((entry) => entry.isFile()).map((entry) => join(entry.parentPath ?? entry.path, entry.name));
}

// La clé publique peut être donnée directement, ou lue dans le fichier .env.local du nouveau projet
// (ex. C:\dev\portfolio-test-restauration\.env.local) : elle n'a alors pas à être recopiée.
async function resolveKey(value, targetHost) {
  if (!value || !value.toLowerCase().endsWith(".env.local")) return value;
  const text = await readFile(value, "utf8").catch(() => fail(`Fichier introuvable : ${value}`));
  const read = (name) => text.match(new RegExp(`^${name}=(.*)$`, "m"))?.[1]?.trim().replace(/^["']|["']$/g, "");
  const url = read("NEXT_PUBLIC_SUPABASE_URL");
  if (!url || new URL(url).hostname !== targetHost) fail("Ce fichier .env.local ne correspond pas à l'adresse du nouveau projet indiquée.");
  return read("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY");
}

async function uploadFiles(backupFolder, targetUrl, keyOrEnvFile) {
  const { host } = await checkTarget(targetUrl);
  const publishableKey = await resolveKey(keyOrEnvFile, host);
  if (!publishableKey) fail("Indiquez la clé publique (publishable key) du NOUVEAU projet, ou le chemin de son fichier .env.local.");
  const manifest = JSON.parse(await readFile(join(backupFolder, "manifeste.json"), "utf8"));
  const supabase = createClient(targetUrl, publishableKey, { auth: { persistSession: false, autoRefreshToken: false } });

  console.log("\nEnvoi des fichiers vers le NOUVEAU projet\n");
  const email = await ask("E-mail du compte administrateur du NOUVEAU projet : ");
  const password = await ask("Mot de passe (il ne s'affiche pas) : ", true);
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error || data.user?.app_metadata?.role !== "admin") fail("Connexion refusée, ou compte sans rôle administrateur dans le nouveau projet.");

  let sent = 0;
  let failed = 0;
  for (const bucket of BUCKETS) {
    const base = join(backupFolder, "fichiers", bucket);
    const types = new Map((manifest.buckets?.[bucket]?.liste ?? []).map((file) => [file.chemin, file.type]));
    for (const file of await listLocalFiles(base)) {
      const path = relative(base, file).split(sep).join("/");
      const { error: uploadError } = await supabase.storage
        .from(bucket)
        .upload(path, await readFile(file), { contentType: types.get(path) ?? undefined, upsert: false });
      if (uploadError) {
        failed++;
        console.error(`  ${bucket}/${path} : ÉCHEC (${uploadError.message})`);
      } else {
        sent++;
      }
    }
    console.log(`  Bucket ${bucket} : terminé`);
  }
  await supabase.auth.signOut({ scope: "local" });
  console.log(`\n${sent} fichier(s) envoyé(s), ${failed} échec(s).\n`);
  process.exit(failed ? 2 : 0);
}

const [command, backupFolder, targetUrl, publishableKey] = process.argv.slice(2);
if (!backupFolder || !targetUrl || !["sql", "fichiers"].includes(command)) {
  fail(
    'Utilisation :\n  node scripts/restauration-supabase.mjs sql "<dossier de sauvegarde>" "<adresse du nouveau projet>"\n' +
      '  node scripts/restauration-supabase.mjs fichiers "<dossier de sauvegarde>" "<adresse du nouveau projet>" "<clé publique du nouveau projet>"',
  );
}
await (command === "sql" ? buildSql(backupFolder, targetUrl) : uploadFiles(backupFolder, targetUrl, publishableKey));
