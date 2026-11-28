"use server";

import { updateTag } from "next/cache";
import { z } from "zod";
import { TAGS } from "@/lib/data/content";
import { nextOrder } from "@/lib/actions/admin/list-helpers";
import { SAVE_FAILED, emptyToNull, type AdminActionResult } from "@/lib/actions/admin/result";
import { runAdminAction } from "@/lib/actions/admin/run";
import { idSchema } from "@/lib/validations/about";
import { experienceSchema, monthToDate } from "@/lib/validations/experiences";
import { skillsSectionSchema as sectionTextSchema } from "@/lib/validations/skills";

const invalid = (error: z.ZodError): AdminActionResult => ({
  ok: false,
  message: "Certains champs sont incorrects. Vérifiez le formulaire.",
  fieldErrors: z.flattenError(error).fieldErrors,
});

// Titre et introduction de la section « Mon parcours »
export async function updateParcoursSection(input: unknown): Promise<AdminActionResult> {
  return runAdminAction("section Parcours", async (supabase) => {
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
      .eq("cle", "parcours");
    if (error) return SAVE_FAILED;
    updateTag(TAGS.sections);
    return { ok: true, message: "Section Parcours mise à jour." };
  });
}

// Ajout ou modification d'une expérience / formation
export async function saveExperience(input: unknown, id?: number): Promise<AdminActionResult> {
  return runAdminAction("expérience", async (supabase) => {
    const parsed = experienceSchema.safeParse(input);
    if (!parsed.success) return invalid(parsed.error);
    const v = parsed.data;
    const row = {
      type: v.type,
      intitule_fr: v.intitule_fr,
      intitule_en: emptyToNull(v.intitule_en),
      organisation: v.organisation,
      date_debut: monthToDate(v.date_debut),
      date_fin: v.en_cours ? null : monthToDate(v.date_fin),
      description_fr: emptyToNull(v.description_fr),
      description_en: emptyToNull(v.description_en),
    };
    const { error } =
      id === undefined
        ? await supabase.from("experiences").insert({ ...row, ordre: await nextOrder(supabase, "experiences") })
        : await supabase.from("experiences").update(row).eq("id", idSchema.parse(id));
    if (error) {
      console.error("[Admin] Expérience", error);
      return SAVE_FAILED;
    }
    updateTag(TAGS.experiences);
    const label = v.type === "formation" ? "Formation" : "Expérience";
    return { ok: true, message: id === undefined ? `${label} ajoutée.` : `${label} modifiée.` };
  });
}

export async function deleteExperience(id: number): Promise<AdminActionResult> {
  return runAdminAction("suppression expérience", async (supabase) => {
    const { error } = await supabase.from("experiences").delete().eq("id", idSchema.parse(id));
    if (error) return SAVE_FAILED;
    updateTag(TAGS.experiences);
    return { ok: true, message: "Élément du parcours supprimé." };
  });
}
