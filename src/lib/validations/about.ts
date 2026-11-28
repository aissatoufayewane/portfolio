import { z } from "zod";
import { ICONS } from "@/lib/icons";

const requiredFr = (max: number, label: string) =>
  z.string().trim().min(1, `${label} (français) est obligatoire.`).max(max, `${max} caractères maximum.`);
const optionalText = (max: number) => z.string().trim().max(max, `${max} caractères maximum.`);

// Liste fermée des icônes autorisées (impossible d'enregistrer une icône hors de lib/icons.ts)
const iconNames = Object.keys(ICONS) as [keyof typeof ICONS, ...(keyof typeof ICONS)[]];
export const iconSchema = z.enum(iconNames, { message: "Choisissez une icône dans la liste." });

// Titre de section + présentation « Qui je suis » (tables sections et profil)
export const aboutSectionSchema = z.object({
  titre_fr: requiredFr(100, "Le titre"),
  titre_en: optionalText(100),
  mot_en_valeur_fr: optionalText(40),
  mot_en_valeur_en: optionalText(40),
  presentation_fr: requiredFr(1500, "La présentation"),
  presentation_en: optionalText(1500),
});
export type AboutSectionInput = z.infer<typeof aboutSectionSchema>;

// Centre d'intérêt (table centres_interet)
export const centreInteretSchema = z.object({
  libelle_fr: requiredFr(60, "Le libellé"),
  libelle_en: optionalText(60),
  icone: iconSchema,
});
export type CentreInteretInput = z.infer<typeof centreInteretSchema>;

// Langue (table langues)
export const langueSchema = z.object({
  libelle_fr: requiredFr(40, "La langue"),
  libelle_en: optionalText(40),
  niveau_fr: requiredFr(40, "Le niveau"),
  niveau_en: optionalText(40),
});
export type LangueInput = z.infer<typeof langueSchema>;

// Identifiant d'une ligne (nombre entier positif)
export const idSchema = z.number().int().positive();
export const directionSchema = z.enum(["up", "down"]);
