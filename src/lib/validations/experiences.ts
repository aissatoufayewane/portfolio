import { z } from "zod";

const MONTH = /^\d{4}-(0[1-9]|1[0-2])$/; // format « 2022-09 » (champ <input type="month">)

// Ligne du parcours (table experiences) — même schéma pour le formulaire et le serveur
export const experienceSchema = z
  .object({
    type: z.enum(["experience", "formation"], { message: "Choisissez « Expérience » ou « Formation »." }),
    intitule_fr: z.string().trim().min(1, "L'intitulé (français) est obligatoire.").max(120, "120 caractères maximum."),
    intitule_en: z.string().trim().max(120, "120 caractères maximum."),
    organisation: z.string().trim().min(1, "L'organisation est obligatoire.").max(150, "150 caractères maximum."),
    date_debut: z.string().regex(MONTH, "Choisissez le mois et l'année de début."),
    en_cours: z.boolean(),
    date_fin: z.string(),
    description_fr: z.string().trim().max(600, "600 caractères maximum."),
    description_en: z.string().trim().max(600, "600 caractères maximum."),
  })
  .superRefine((value, ctx) => {
    if (value.en_cours) return; // « En cours » : pas de date de fin
    if (!MONTH.test(value.date_fin)) {
      ctx.addIssue({ code: "custom", path: ["date_fin"], message: "Choisissez la date de fin, ou cochez « En cours »." });
      return;
    }
    // Comparer « 2022-09 » et « 2021-05 » comme du texte fonctionne car le format est fixe (année puis mois)
    if (value.date_fin < value.date_debut) {
      ctx.addIssue({ code: "custom", path: ["date_fin"], message: "La date de fin ne peut pas être avant la date de début." });
    }
  });

export type ExperienceInput = z.infer<typeof experienceSchema>;

// « 2022-09 » → « 2022-09-01 » (la base stocke une date complète, au 1er du mois)
export const monthToDate = (month: string) => `${month}-01`;
