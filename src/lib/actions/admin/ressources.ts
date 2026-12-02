"use server";

import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import { SAVE_FAILED, emptyToNull, type AdminActionResult } from "@/lib/actions/admin/result";
import { runAdminAction } from "@/lib/actions/admin/run";
import { idSchema } from "@/lib/validations/about";
import { resourceSchema, uploadedFileSchema } from "@/lib/validations/ressources";

// Ressources de cours : espace PRIVÉ de l'administratrice (rien n'est affiché sur le site public).
// Le fichier est envoyé par le navigateur directement dans le bucket privé « ressources »
// (avec la session admin, contrôlée par la RLS du stockage) ; ces actions enregistrent ensuite la fiche.

const BUCKET = "ressources";

const invalid = (error: z.ZodError): AdminActionResult => ({
  ok: false,
  message: "Certains champs sont incorrects. Vérifiez le formulaire.",
  fieldErrors: z.flattenError(error).fieldErrors,
});

// Vérifie que le fichier annoncé existe vraiment dans le bucket privé
async function fileExists(supabase: SupabaseClient, path: string) {
  const [folder, name] = path.split("/");
  const { data } = await supabase.storage.from(BUCKET).list(folder, { search: name });
  return Boolean(data?.some((file) => file.name === name));
}

async function removeFile(supabase: SupabaseClient, path: string | null | undefined) {
  if (!path) return;
  const { error } = await supabase.storage.from(BUCKET).remove([path]);
  if (error) console.error("[Admin] Suppression du fichier de ressource impossible", error);
}

// Ajout (id absent) ou modification d'une ressource. « file » : seulement si un nouveau fichier vient d'être envoyé.
export async function saveResource(input: unknown, file?: unknown, id?: number): Promise<AdminActionResult> {
  return runAdminAction("ressource", async (supabase) => {
    const parsed = resourceSchema.safeParse(input);
    if (!parsed.success) return invalid(parsed.error);
    const v = parsed.data;

    let newFile: z.infer<typeof uploadedFileSchema> | undefined;
    if (file !== undefined && file !== null) {
      const parsedFile = uploadedFileSchema.safeParse(file);
      if (!parsedFile.success || !(await fileExists(supabase, parsedFile.data.chemin))) {
        return { ok: false, message: "Le fichier n'a pas été reçu. Choisissez-le de nouveau." };
      }
      newFile = parsedFile.data;
    }

    // Ressource actuelle (modification) : pour garder ou remplacer son fichier
    let current: { type: string; fichier_chemin: string | null } | null = null;
    if (id !== undefined) {
      const { data } = await supabase.from("ressources").select("type, fichier_chemin").eq("id", idSchema.parse(id)).maybeSingle();
      if (!data) return { ok: false, message: "Cette ressource n'existe plus." };
      current = data;
    }

    if (v.type === "fichier" && !newFile && !current?.fichier_chemin) {
      if (file !== undefined) await removeFile(supabase, (file as { chemin?: string })?.chemin);
      return { ok: false, message: "Choisissez un fichier.", fieldErrors: { fichier: ["Choisissez un fichier."] } };
    }

    const row: Record<string, string | number | null> = {
      titre: v.titre,
      description: emptyToNull(v.description),
      type: v.type,
      module: emptyToNull(v.module),
      thematique: emptyToNull(v.thematique),
      competence_id: v.competence_id ? Number(v.competence_id) : null,
      ...(v.type === "lien"
        ? {
            url: v.url.trim(),
            categorie_lien: v.categorie_lien || "autre",
            fichier_chemin: null,
            fichier_nom: null,
            fichier_taille: null,
            fichier_type: null,
          }
        : {
            url: null,
            categorie_lien: null,
            ...(newFile
              ? { fichier_chemin: newFile.chemin, fichier_nom: newFile.nom, fichier_taille: newFile.taille, fichier_type: newFile.type }
              : {}),
          }),
    };

    const { error } =
      id === undefined
        ? await supabase.from("ressources").insert(row)
        : await supabase.from("ressources").update(row).eq("id", idSchema.parse(id));

    if (error) {
      console.error("[Admin] Ressource", error);
      if (newFile) await removeFile(supabase, newFile.chemin); // pas de fichier orphelin
      return SAVE_FAILED;
    }

    // L'ancien fichier est supprimé s'il a été remplacé, ou si la ressource est devenue un lien
    if (current?.fichier_chemin && (newFile || v.type === "lien")) await removeFile(supabase, current.fichier_chemin);

    return { ok: true, message: id === undefined ? "Ressource ajoutée." : "Ressource modifiée." };
  });
}

// Supprime une ressource et son fichier
export async function deleteResource(id: number): Promise<AdminActionResult> {
  return runAdminAction("suppression ressource", async (supabase) => {
    const safeId = idSchema.parse(id);
    const { data: current } = await supabase.from("ressources").select("fichier_chemin").eq("id", safeId).maybeSingle();
    const { error } = await supabase.from("ressources").delete().eq("id", safeId);
    if (error) return SAVE_FAILED;
    await removeFile(supabase, current?.fichier_chemin);
    return { ok: true, message: "Ressource supprimée." };
  });
}

// Annule un envoi abandonné (fichier envoyé mais fiche non enregistrée)
export async function discardUploadedFile(file: unknown): Promise<AdminActionResult> {
  return runAdminAction("annulation envoi", async (supabase) => {
    const parsed = uploadedFileSchema.safeParse(file);
    if (!parsed.success) return { ok: false, message: "Fichier invalide." };
    const { count } = await supabase
      .from("ressources")
      .select("id", { count: "exact", head: true })
      .eq("fichier_chemin", parsed.data.chemin);
    if (!count) await removeFile(supabase, parsed.data.chemin); // jamais un fichier déjà rattaché à une fiche
    return { ok: true, message: "Envoi annulé." };
  });
}
