"use server";

import { updateTag } from "next/cache";
import { z } from "zod";
import { TAGS } from "@/lib/data/content";
import { moveRow, nextOrder } from "@/lib/actions/admin/list-helpers";
import { SAVE_FAILED, emptyToNull, type AdminActionResult } from "@/lib/actions/admin/result";
import { runAdminAction } from "@/lib/actions/admin/run";
import { deleteAttestation, uploadAttestation } from "@/lib/storage";
import { directionSchema, idSchema } from "@/lib/validations/about";
import { ATTESTATION_MAX_BYTES, CERTIFICATION_FLAGS, certificationSchema } from "@/lib/validations/certifications";
import { skillsSectionSchema as sectionTextSchema } from "@/lib/validations/skills";

const invalid = (error: z.ZodError): AdminActionResult => ({
  ok: false,
  message: "Certains champs sont incorrects. Vérifiez le formulaire.",
  fieldErrors: z.flattenError(error).fieldErrors,
});

// Le site affiche les certifications ET le titre de leur section : on rafraîchit les deux
function refreshSite() {
  updateTag(TAGS.certifications);
}

// Titre et introduction de la section « Certifications » du site
export async function updateCertificationsSection(input: unknown): Promise<AdminActionResult> {
  return runAdminAction("section Certifications", async (supabase) => {
    const parsed = sectionTextSchema.safeParse(input);
    if (!parsed.success) return invalid(parsed.error);
    const v = parsed.data;
    const { error } = await supabase
      .from("sections")
      .update({
        titre_fr: v.titre_fr,
        titre_en: emptyToNull(v.titre_en),
        mot_en_valeur_fr: emptyToNull(v.mot_en_valeur_fr),
        mot_en_valeur_en: emptyToNull(v.mot_en_valeur_en),
        intro_fr: emptyToNull(v.intro_fr),
        intro_en: emptyToNull(v.intro_en),
      })
      .eq("cle", "certifications");
    if (error) return SAVE_FAILED;
    updateTag(TAGS.sections);
    return { ok: true, message: "Section Certifications mise à jour." };
  });
}

// Ajout (id absent) ou modification d'une certification, avec attestation facultative (PDF ou image vérifiés)
export async function saveCertification(formData: FormData, id?: number): Promise<AdminActionResult> {
  return runAdminAction("certification", async (supabase) => {
    const parsed = certificationSchema.safeParse({
      titre_fr: formData.get("titre_fr") ?? "",
      titre_en: formData.get("titre_en") ?? "",
      organisme: formData.get("organisme") ?? "",
      date_obtention: formData.get("date_obtention") ?? "",
      lien_verification: formData.get("lien_verification") ?? "",
      afficher: formData.get("afficher") === "1",
      attestation_publique: formData.get("attestation_publique") === "1",
    });
    if (!parsed.success) return invalid(parsed.error);
    const v = parsed.data;

    let current: { attestation_chemin: string | null } | null = null;
    if (id !== undefined) {
      const { data } = await supabase.from("certifications").select("attestation_chemin").eq("id", idSchema.parse(id)).maybeSingle();
      if (!data) return { ok: false, message: "Cette certification n'existe plus." };
      current = data;
    }

    // Attestation : nouvelle, retirée, ou inchangée
    const file = formData.get("attestation");
    const removeFile = formData.get("retirer_attestation") === "1";
    let uploaded: { path: string; mime: string } | undefined;
    if (file instanceof File && file.size > 0) {
      const upload = await uploadAttestation(supabase, file, ATTESTATION_MAX_BYTES);
      if (!upload.ok) return { ok: false, message: upload.message, fieldErrors: { attestation: [upload.message] } };
      uploaded = upload;
    }
    const keepsFile = Boolean(uploaded || (current?.attestation_chemin && !removeFile));

    const row = {
      titre_fr: v.titre_fr,
      titre_en: emptyToNull(v.titre_en),
      organisme: v.organisme,
      date_obtention: v.date_obtention,
      lien_verification: emptyToNull(v.lien_verification),
      afficher: v.afficher,
      // Sans attestation, rien à rendre consultable
      attestation_publique: keepsFile ? v.attestation_publique : false,
      ...(uploaded
        ? { attestation_chemin: uploaded.path, attestation_type: uploaded.mime }
        : removeFile
          ? { attestation_chemin: null, attestation_type: null }
          : {}),
    };

    const { error } =
      id === undefined
        ? await supabase.from("certifications").insert({ ...row, ordre: await nextOrder(supabase, "certifications") })
        : await supabase.from("certifications").update(row).eq("id", idSchema.parse(id));

    if (error) {
      console.error("[Admin] Certification", error);
      if (uploaded) await deleteAttestation(supabase, uploaded.path); // pas de fichier orphelin
      return SAVE_FAILED;
    }
    if (current?.attestation_chemin && (uploaded || removeFile)) await deleteAttestation(supabase, current.attestation_chemin);

    refreshSite();
    return { ok: true, message: id === undefined ? "Certification ajoutée." : "Certification modifiée." };
  });
}

// Interrupteurs de la liste : « Afficher sur le portfolio » et « Attestation consultable »
export async function setCertificationFlag(id: number, flag: unknown, value: unknown): Promise<AdminActionResult> {
  return runAdminAction("affichage certification", async (supabase) => {
    const field = z.enum(CERTIFICATION_FLAGS).safeParse(flag);
    if (!field.success || typeof value !== "boolean") return { ok: false, message: "Valeur invalide." };
    const safeId = idSchema.parse(id);

    if (field.data === "attestation_publique" && value) {
      const { data } = await supabase.from("certifications").select("attestation_chemin").eq("id", safeId).maybeSingle();
      if (!data?.attestation_chemin) return { ok: false, message: "Ajoutez d'abord une attestation à cette certification." };
    }

    const { error } = await supabase.from("certifications").update({ [field.data]: value }).eq("id", safeId);
    if (error) return SAVE_FAILED;
    refreshSite();
    const messages = {
      afficher: value ? "Certification affichée sur le portfolio." : "Certification masquée du portfolio.",
      attestation_publique: value
        ? "Attestation consultable par les visiteurs (si la certification est affichée)."
        : "Attestation privée : les visiteurs ne peuvent plus l'ouvrir.",
    };
    return { ok: true, message: messages[field.data] };
  });
}

export async function moveCertification(id: number, direction: "up" | "down"): Promise<AdminActionResult> {
  return runAdminAction("ordre certifications", async (supabase) => {
    const moved = await moveRow(supabase, "certifications", idSchema.parse(id), directionSchema.parse(direction));
    if (!moved) return SAVE_FAILED;
    refreshSite();
    return { ok: true, message: "Ordre mis à jour." };
  });
}

export async function deleteCertification(id: number): Promise<AdminActionResult> {
  return runAdminAction("suppression certification", async (supabase) => {
    const safeId = idSchema.parse(id);
    const { data: current } = await supabase.from("certifications").select("attestation_chemin").eq("id", safeId).maybeSingle();
    const { error } = await supabase.from("certifications").delete().eq("id", safeId);
    if (error) return SAVE_FAILED;
    await deleteAttestation(supabase, current?.attestation_chemin);
    refreshSite();
    return { ok: true, message: "Certification supprimée." };
  });
}
