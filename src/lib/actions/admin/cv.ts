"use server";

import { updateTag } from "next/cache";
import { TAGS } from "@/lib/data/content";
import { SAVE_FAILED, type AdminActionResult } from "@/lib/actions/admin/result";
import { runAdminAction } from "@/lib/actions/admin/run";
import { deleteDocumentByUrl, uploadPdf } from "@/lib/storage";

// Remplace le CV : vérifie le PDF (signature), l'envoie, met à jour le profil, supprime l'ancien fichier
export async function replaceCv(formData: FormData): Promise<AdminActionResult> {
  return runAdminAction("remplacement du CV", async (supabase) => {
    const file = formData.get("file");
    if (!(file instanceof File)) return { ok: false, message: "Aucun fichier reçu." };

    const upload = await uploadPdf(supabase, file);
    if (!upload.ok) return { ok: false, message: upload.message };

    const { data: current } = await supabase.from("profil").select("cv_url").eq("id", 1).single();
    const { error } = await supabase.from("profil").update({ cv_url: upload.url }).eq("id", 1);
    if (error) {
      console.error("[Admin] Mise à jour du CV", error);
      await deleteDocumentByUrl(supabase, upload.url); // pas de fichier orphelin
      return SAVE_FAILED;
    }
    await deleteDocumentByUrl(supabase, current?.cv_url as string | null);
    updateTag(TAGS.profil);
    return { ok: true, message: "CV mis à jour : le bouton « Télécharger mon CV » propose maintenant ce fichier." };
  });
}

// Retire le CV du site : vide cv_url et supprime le fichier
export async function removeCv(): Promise<AdminActionResult> {
  return runAdminAction("retrait du CV", async (supabase) => {
    const { data: current } = await supabase.from("profil").select("cv_url").eq("id", 1).single();
    const { error } = await supabase.from("profil").update({ cv_url: null }).eq("id", 1);
    if (error) return SAVE_FAILED;
    await deleteDocumentByUrl(supabase, current?.cv_url as string | null);
    updateTag(TAGS.profil);
    return { ok: true, message: "CV retiré : le bouton de téléchargement n'apparaît plus sur le site." };
  });
}
