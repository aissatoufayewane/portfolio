"use server";

import { updateTag } from "next/cache";
import { z } from "zod";
import { TAGS } from "@/lib/data/content";
import { moveRow, nextOrder } from "@/lib/actions/admin/list-helpers";
import { SAVE_FAILED, emptyToNull, type AdminActionResult } from "@/lib/actions/admin/result";
import { runAdminAction } from "@/lib/actions/admin/run";
import {
  aboutSectionSchema,
  centreInteretSchema,
  directionSchema,
  idSchema,
  langueSchema,
} from "@/lib/validations/about";

const invalid = (error: z.ZodError): AdminActionResult => ({
  ok: false,
  message: "Certains champs sont incorrects. Vérifiez le formulaire.",
  fieldErrors: z.flattenError(error).fieldErrors,
});

// --- Titre de la section + présentation « Qui je suis » ---------------------

export async function updateAboutSection(input: unknown): Promise<AdminActionResult> {
  return runAdminAction("section À propos", async (supabase) => {
    const parsed = aboutSectionSchema.safeParse(input);
    if (!parsed.success) return invalid(parsed.error);
    const v = parsed.data;

    const [section, profil] = await Promise.all([
      supabase
        .from("sections")
        .update({
          titre_fr: v.titre_fr,
          titre_en: emptyToNull(v.titre_en),
          mot_en_valeur_fr: emptyToNull(v.mot_en_valeur_fr),
          mot_en_valeur_en: emptyToNull(v.mot_en_valeur_en),
        })
        .eq("cle", "a-propos"),
      supabase
        .from("profil")
        .update({ presentation_fr: v.presentation_fr, presentation_en: emptyToNull(v.presentation_en) })
        .eq("id", 1),
    ]);
    if (section.error || profil.error) {
      console.error("[Admin] À propos", section.error ?? profil.error);
      return SAVE_FAILED;
    }
    updateTag(TAGS.sections);
    updateTag(TAGS.profil);
    return { ok: true, message: "Section À propos mise à jour." };
  });
}

// --- Centres d'intérêt ------------------------------------------------------

export async function saveCentreInteret(input: unknown, id?: number): Promise<AdminActionResult> {
  return runAdminAction("centre d'intérêt", async (supabase) => {
    const parsed = centreInteretSchema.safeParse(input);
    if (!parsed.success) return invalid(parsed.error);
    const row = {
      libelle_fr: parsed.data.libelle_fr,
      libelle_en: emptyToNull(parsed.data.libelle_en),
      icone: parsed.data.icone,
    };

    const { error } =
      id === undefined
        ? await supabase.from("centres_interet").insert({ ...row, ordre: await nextOrder(supabase, "centres_interet") })
        : await supabase.from("centres_interet").update(row).eq("id", idSchema.parse(id));
    if (error) {
      console.error("[Admin] Centre d'intérêt", error);
      return SAVE_FAILED;
    }
    updateTag(TAGS.centresInteret);
    return { ok: true, message: id === undefined ? "Centre d'intérêt ajouté." : "Centre d'intérêt modifié." };
  });
}

export async function deleteCentreInteret(id: number): Promise<AdminActionResult> {
  return runAdminAction("suppression centre d'intérêt", async (supabase) => {
    const { error } = await supabase.from("centres_interet").delete().eq("id", idSchema.parse(id));
    if (error) return SAVE_FAILED;
    updateTag(TAGS.centresInteret);
    return { ok: true, message: "Centre d'intérêt supprimé." };
  });
}

export async function moveCentreInteret(id: number, direction: "up" | "down"): Promise<AdminActionResult> {
  return runAdminAction("ordre centres d'intérêt", async (supabase) => {
    const moved = await moveRow(supabase, "centres_interet", idSchema.parse(id), directionSchema.parse(direction));
    if (!moved) return SAVE_FAILED;
    updateTag(TAGS.centresInteret);
    return { ok: true, message: "Ordre mis à jour." };
  });
}

// --- Langues ----------------------------------------------------------------

export async function saveLangue(input: unknown, id?: number): Promise<AdminActionResult> {
  return runAdminAction("langue", async (supabase) => {
    const parsed = langueSchema.safeParse(input);
    if (!parsed.success) return invalid(parsed.error);
    const row = {
      libelle_fr: parsed.data.libelle_fr,
      libelle_en: emptyToNull(parsed.data.libelle_en),
      niveau_fr: parsed.data.niveau_fr,
      niveau_en: emptyToNull(parsed.data.niveau_en),
    };

    const { error } =
      id === undefined
        ? await supabase.from("langues").insert({ ...row, ordre: await nextOrder(supabase, "langues") })
        : await supabase.from("langues").update(row).eq("id", idSchema.parse(id));
    if (error) {
      console.error("[Admin] Langue", error);
      return SAVE_FAILED;
    }
    updateTag(TAGS.langues);
    return { ok: true, message: id === undefined ? "Langue ajoutée." : "Langue modifiée." };
  });
}

export async function deleteLangue(id: number): Promise<AdminActionResult> {
  return runAdminAction("suppression langue", async (supabase) => {
    const { error } = await supabase.from("langues").delete().eq("id", idSchema.parse(id));
    if (error) return SAVE_FAILED;
    updateTag(TAGS.langues);
    return { ok: true, message: "Langue supprimée." };
  });
}

export async function moveLangue(id: number, direction: "up" | "down"): Promise<AdminActionResult> {
  return runAdminAction("ordre langues", async (supabase) => {
    const moved = await moveRow(supabase, "langues", idSchema.parse(id), directionSchema.parse(direction));
    if (!moved) return SAVE_FAILED;
    updateTag(TAGS.langues);
    return { ok: true, message: "Ordre mis à jour." };
  });
}
