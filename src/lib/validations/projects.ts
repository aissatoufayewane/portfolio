import { z } from "zod";
import { SLUG_PATTERN } from "@/lib/slug";

const requiredFr = (max: number, label: string) =>
  z.string().trim().min(1, `${label} (français) est obligatoire.`).max(max, `${max} caractères maximum.`);
const optionalText = (max: number) => z.string().trim().max(max, `${max} caractères maximum.`);

// Lien facultatif : vide, ou une adresse complète en https:// (même règle que la base)
const optionalHttpsUrl = z
  .string()
  .trim()
  .max(500, "Adresse trop longue.")
  .refine((value) => value === "" || /^https:\/\/[^\s]+\.[^\s]+$/.test(value), {
    message: "L'adresse doit commencer par https:// (exemple : https://www.youtube.com/watch?v=…).",
  });

// Fiche projet (table projets) — même schéma pour le formulaire et le serveur
export const projetSchema = z.object({
  titre_fr: requiredFr(100, "Le titre"),
  titre_en: optionalText(100),
  slug: z
    .string()
    .trim()
    .min(1, "L'adresse (slug) est obligatoire.")
    .max(80, "80 caractères maximum.")
    .regex(SLUG_PATTERN, "Uniquement des lettres minuscules sans accents, des chiffres et des tirets (ex. : joj-dakar-2026)."),
  domaine_fr: requiredFr(60, "Le domaine"),
  domaine_en: optionalText(60),
  description_courte_fr: requiredFr(300, "La description courte"),
  description_courte_en: optionalText(300),
  outils: optionalText(300),
  video_url: optionalHttpsUrl,
  demo_url: optionalHttpsUrl,
  image_couverture_alt_fr: requiredFr(150, "Le texte alternatif de l'image"),
  image_couverture_alt_en: optionalText(150),
  contexte_fr: optionalText(2000),
  contexte_en: optionalText(2000),
  role_fr: optionalText(2000),
  role_en: optionalText(2000),
  resultats_fr: optionalText(2000),
  resultats_en: optionalText(2000),
  publie: z.boolean(),
  phare: z.boolean(),
});
export type ProjetInput = z.infer<typeof projetSchema>;

// « Figma, Balsamiq , ,Notion » → ["Figma", "Balsamiq", "Notion"]
export function parseOutils(value: string): string[] {
  return value
    .split(",")
    .map((tool) => tool.trim())
    .filter(Boolean)
    .slice(0, 20);
}

// Étape de la démarche (table projet_etapes)
export const etapeSchema = z.object({
  titre_fr: requiredFr(100, "Le titre"),
  titre_en: optionalText(100),
  description_fr: requiredFr(600, "La description"),
  description_en: optionalText(600),
});
export type EtapeInput = z.infer<typeof etapeSchema>;

export const projetIdSchema = z.uuid();

// Galerie d'un projet (table projet_images)
export const GALLERY_MAX_IMAGES = 12;
export const galleryAltSchema = z.object({
  alt_fr: requiredFr(150, "Le texte alternatif"),
  alt_en: optionalText(150),
});
export type GalleryAltInput = z.infer<typeof galleryAltSchema>;
