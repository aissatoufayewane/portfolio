"use server";

import { updateTag } from "next/cache";
import { z } from "zod";
import { TAGS } from "@/lib/data/content";
import { moveRow, nextOrder } from "@/lib/actions/admin/list-helpers";
import { SAVE_FAILED, emptyToNull, type AdminActionResult } from "@/lib/actions/admin/result";
import { runAdminAction } from "@/lib/actions/admin/run";
import { directionSchema, idSchema } from "@/lib/validations/about";
import { coordonneesSchema, lienSocialSchema, normalizePhone } from "@/lib/validations/admin-contact";
import { skillsSectionSchema as sectionTextSchema } from "@/lib/validations/skills";

const invalid = (error: z.ZodError): AdminActionResult => ({
  ok: false,
  message: "Certains champs sont incorrects. Vérifiez le formulaire.",
  fieldErrors: z.flattenError(error).fieldErrors,
});

// Titre et introduction de la section Contact
export async function updateContactSection(input: unknown): Promise<AdminActionResult> {
  return runAdminAction("section Contact", async (supabase) => {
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
      .eq("cle", "contact");
    if (error) return SAVE_FAILED;
    updateTag(TAGS.sections);
    return { ok: true, message: "Section Contact mise à jour." };
  });
}

// E-mail et WhatsApp (table profil)
export async function updateCoordonnees(input: unknown): Promise<AdminActionResult> {
  return runAdminAction("coordonnées", async (supabase) => {
    const parsed = coordonneesSchema.safeParse(input);
    if (!parsed.success) return invalid(parsed.error);
    const { error } = await supabase
      .from("profil")
      .update({ email: parsed.data.email, whatsapp: normalizePhone(parsed.data.whatsapp) })
      .eq("id", 1);
    if (error) {
      console.error("[Admin] Coordonnées", error);
      return SAVE_FAILED;
    }
    updateTag(TAGS.profil);
    return { ok: true, message: "Coordonnées mises à jour." };
  });
}

// --- Réseaux sociaux --------------------------------------------------------

export async function saveLienSocial(input: unknown, id?: number): Promise<AdminActionResult> {
  return runAdminAction("réseau social", async (supabase) => {
    const parsed = lienSocialSchema.safeParse(input);
    if (!parsed.success) return invalid(parsed.error);
    const row = { reseau: parsed.data.reseau, url: parsed.data.url, icone: parsed.data.icone };
    const { error } =
      id === undefined
        ? await supabase.from("liens_sociaux").insert({ ...row, ordre: await nextOrder(supabase, "liens_sociaux") })
        : await supabase.from("liens_sociaux").update(row).eq("id", idSchema.parse(id));
    if (error) {
      console.error("[Admin] Réseau social", error);
      return SAVE_FAILED;
    }
    updateTag(TAGS.liensSociaux);
    return { ok: true, message: id === undefined ? "Réseau ajouté." : "Réseau modifié." };
  });
}

export async function deleteLienSocial(id: number): Promise<AdminActionResult> {
  return runAdminAction("suppression réseau", async (supabase) => {
    const { error } = await supabase.from("liens_sociaux").delete().eq("id", idSchema.parse(id));
    if (error) return SAVE_FAILED;
    updateTag(TAGS.liensSociaux);
    return { ok: true, message: "Réseau supprimé." };
  });
}

export async function moveLienSocial(id: number, direction: "up" | "down"): Promise<AdminActionResult> {
  return runAdminAction("ordre réseaux", async (supabase) => {
    const moved = await moveRow(supabase, "liens_sociaux", idSchema.parse(id), directionSchema.parse(direction));
    if (!moved) return SAVE_FAILED;
    updateTag(TAGS.liensSociaux);
    return { ok: true, message: "Ordre des réseaux mis à jour." };
  });
}
