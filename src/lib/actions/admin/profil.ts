"use server";

import { updateTag } from "next/cache";
import { z } from "zod";
import { AdminAccessError, requireAdmin } from "@/lib/auth/require-admin";
import { TAGS } from "@/lib/data/content";
import { deleteMediaByUrl, uploadImage } from "@/lib/storage";
import { profilSchema } from "@/lib/validations/profil";
import { ACCESS_DENIED, SAVE_FAILED, emptyToNull, type AdminActionResult } from "@/lib/actions/admin/result";
import { runAdminAction } from "@/lib/actions/admin/run";
import { STATUT_LABELS, statutSchema } from "@/lib/validations/profil-statut";

// Badge de disponibilité affiché dans le Hero (enregistré dès qu'il est choisi)
export async function updateStatut(statut: unknown): Promise<AdminActionResult> {
  return runAdminAction("badge de disponibilité", async (supabase) => {
    const parsed = statutSchema.safeParse(statut);
    if (!parsed.success) return { ok: false, message: "Choisissez un badge dans la liste." };
    const { error } = await supabase.from("profil").update({ statut: parsed.data }).eq("id", 1);
    if (error) {
      console.error("[Admin] Badge de disponibilité", error);
      return SAVE_FAILED;
    }
    updateTag(TAGS.profil);
    return {
      ok: true,
      message: parsed.data === "aucun" ? "Badge retiré du site." : `Badge « ${STATUT_LABELS[parsed.data]} » affiché sur le site.`,
    };
  });
}

// Enregistre le module Profil et Hero (textes + photo facultative)
export async function updateProfil(formData: FormData): Promise<AdminActionResult> {
  try {
    const supabase = await requireAdmin();

    // 1. Revalidation des textes côté serveur (même schéma que le formulaire)
    const parsed = profilSchema.safeParse(Object.fromEntries(
      Object.keys(profilSchema.shape).map((key) => [key, formData.get(key) ?? ""]),
    ));
    if (!parsed.success) {
      return {
        ok: false,
        message: "Certains champs sont incorrects. Vérifiez le formulaire.",
        fieldErrors: z.flattenError(parsed.error).fieldErrors,
      };
    }
    const values = parsed.data;

    // 2. Photo : envoyée seulement si une nouvelle image a été choisie
    const photo = formData.get("photo");
    let newPhotoUrl: string | undefined;
    if (photo instanceof File && photo.size > 0) {
      const upload = await uploadImage(supabase, photo, "profil");
      if (!upload.ok) return { ok: false, message: upload.message, fieldErrors: { photo: [upload.message] } };
      newPhotoUrl = upload.url;
    }

    // Ancienne photo (pour la supprimer après le remplacement)
    const { data: current } = await supabase.from("profil").select("photo_url").eq("id", 1).single();

    // 3. Mise à jour de la ligne unique du profil (la RLS vérifie encore le rôle admin)
    const { error } = await supabase
      .from("profil")
      .update({
        nom: values.nom,
        titre_fr: values.titre_fr,
        titre_en: emptyToNull(values.titre_en),
        accroche_fr: values.accroche_fr,
        accroche_en: emptyToNull(values.accroche_en),
        mot_en_valeur_fr: emptyToNull(values.mot_en_valeur_fr),
        mot_en_valeur_en: emptyToNull(values.mot_en_valeur_en),
        intro_fr: values.intro_fr,
        intro_en: emptyToNull(values.intro_en),
        photo_alt_fr: values.photo_alt_fr,
        photo_alt_en: emptyToNull(values.photo_alt_en),
        ...(newPhotoUrl ? { photo_url: newPhotoUrl } : {}),
      })
      .eq("id", 1);

    if (error) {
      console.error("[Admin] Mise à jour du profil impossible", error);
      // L'enregistrement a échoué : on supprime la nouvelle image pour ne pas laisser de fichier orphelin
      if (newPhotoUrl) await deleteMediaByUrl(supabase, newPhotoUrl);
      return SAVE_FAILED;
    }

    if (newPhotoUrl) await deleteMediaByUrl(supabase, current?.photo_url);

    // 4. Le site public se met à jour immédiatement (cache « profil » invalidé)
    updateTag(TAGS.profil);
    return { ok: true, message: "Profil mis à jour." };
  } catch (error) {
    if (error instanceof AdminAccessError) return ACCESS_DENIED;
    console.error("[Admin] Erreur inattendue (profil)", error);
    return SAVE_FAILED;
  }
}
