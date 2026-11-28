"use server";

import { updateTag } from "next/cache";
import { z } from "zod";
import { TAGS } from "@/lib/data/content";
import { moveRow, nextOrder } from "@/lib/actions/admin/list-helpers";
import { SAVE_FAILED, emptyToNull, type AdminActionResult } from "@/lib/actions/admin/result";
import { runAdminAction } from "@/lib/actions/admin/run";
import { directionSchema, idSchema } from "@/lib/validations/about";
import { categorieSchema, competenceSchema, skillsSectionSchema } from "@/lib/validations/skills";

const invalid = (error: z.ZodError): AdminActionResult => ({
  ok: false,
  message: "Certains champs sont incorrects. Vérifiez le formulaire.",
  fieldErrors: z.flattenError(error).fieldErrors,
});

// --- Titre et introduction de la section ------------------------------------

export async function updateSkillsSection(input: unknown): Promise<AdminActionResult> {
  return runAdminAction("section Compétences", async (supabase) => {
    const parsed = skillsSectionSchema.safeParse(input);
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
      .eq("cle", "competences");
    if (error) return SAVE_FAILED;
    updateTag(TAGS.sections);
    return { ok: true, message: "Section Compétences mise à jour." };
  });
}

// --- Catégories -------------------------------------------------------------

export async function saveCategorie(input: unknown, id?: number): Promise<AdminActionResult> {
  return runAdminAction("catégorie", async (supabase) => {
    const parsed = categorieSchema.safeParse(input);
    if (!parsed.success) return invalid(parsed.error);
    const row = { nom_fr: parsed.data.nom_fr, nom_en: emptyToNull(parsed.data.nom_en), icone: parsed.data.icone };
    const { error } =
      id === undefined
        ? await supabase
            .from("categories_competences")
            .insert({ ...row, ordre: await nextOrder(supabase, "categories_competences") })
        : await supabase.from("categories_competences").update(row).eq("id", idSchema.parse(id));
    if (error) return SAVE_FAILED;
    updateTag(TAGS.competences);
    return { ok: true, message: id === undefined ? "Catégorie ajoutée." : "Catégorie modifiée." };
  });
}

// Supprime la catégorie ET ses compétences (suppression en cascade définie dans la base)
export async function deleteCategorie(id: number): Promise<AdminActionResult> {
  return runAdminAction("suppression catégorie", async (supabase) => {
    const { error } = await supabase.from("categories_competences").delete().eq("id", idSchema.parse(id));
    if (error) return SAVE_FAILED;
    updateTag(TAGS.competences);
    return { ok: true, message: "Catégorie supprimée." };
  });
}

export async function moveCategorie(id: number, direction: "up" | "down"): Promise<AdminActionResult> {
  return runAdminAction("ordre catégories", async (supabase) => {
    const moved = await moveRow(supabase, "categories_competences", idSchema.parse(id), directionSchema.parse(direction));
    if (!moved) return SAVE_FAILED;
    updateTag(TAGS.competences);
    return { ok: true, message: "Ordre des catégories mis à jour." };
  });
}

// --- Compétences ------------------------------------------------------------

export async function saveCompetence(input: unknown, id?: number): Promise<AdminActionResult> {
  return runAdminAction("compétence", async (supabase) => {
    const parsed = competenceSchema.safeParse(input);
    if (!parsed.success) return invalid(parsed.error);
    const v = parsed.data;
    const row = {
      nom_fr: v.nom_fr,
      nom_en: emptyToNull(v.nom_en),
      niveau: v.niveau === "" ? null : v.niveau,
      categorie_id: v.categorie_id,
    };
    const inCategory = { column: "categorie_id", value: v.categorie_id };

    let error;
    if (id === undefined) {
      ({ error } = await supabase
        .from("competences")
        .insert({ ...row, ordre: await nextOrder(supabase, "competences", inCategory) }));
    } else {
      // Si la compétence change de catégorie, elle se place à la fin de sa nouvelle catégorie
      const { data: current } = await supabase.from("competences").select("categorie_id").eq("id", idSchema.parse(id)).single();
      const moved = current && current.categorie_id !== v.categorie_id;
      ({ error } = await supabase
        .from("competences")
        .update(moved ? { ...row, ordre: await nextOrder(supabase, "competences", inCategory) } : row)
        .eq("id", id));
    }
    if (error) return SAVE_FAILED;
    updateTag(TAGS.competences);
    return { ok: true, message: id === undefined ? "Compétence ajoutée." : "Compétence modifiée." };
  });
}

export async function deleteCompetence(id: number): Promise<AdminActionResult> {
  return runAdminAction("suppression compétence", async (supabase) => {
    const { error } = await supabase.from("competences").delete().eq("id", idSchema.parse(id));
    if (error) return SAVE_FAILED;
    updateTag(TAGS.competences);
    return { ok: true, message: "Compétence supprimée." };
  });
}

// Réordonne une compétence À L'INTÉRIEUR de sa catégorie
export async function moveCompetence(id: number, direction: "up" | "down"): Promise<AdminActionResult> {
  return runAdminAction("ordre compétences", async (supabase) => {
    const safeId = idSchema.parse(id);
    const { data: current } = await supabase.from("competences").select("categorie_id").eq("id", safeId).single();
    if (!current) return SAVE_FAILED;
    const moved = await moveRow(supabase, "competences", safeId, directionSchema.parse(direction), {
      column: "categorie_id",
      value: current.categorie_id as number,
    });
    if (!moved) return SAVE_FAILED;
    updateTag(TAGS.competences);
    return { ok: true, message: "Ordre mis à jour." };
  });
}
