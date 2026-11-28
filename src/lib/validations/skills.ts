import { z } from "zod";
import { iconSchema } from "@/lib/validations/about";

const requiredFr = (max: number, label: string) =>
  z.string().trim().min(1, `${label} (français) est obligatoire.`).max(max, `${max} caractères maximum.`);
const optionalText = (max: number) => z.string().trim().max(max, `${max} caractères maximum.`);

// Titre, mot mis en valeur et introduction de la section (table sections, clé « competences »)
export const skillsSectionSchema = z.object({
  titre_fr: requiredFr(100, "Le titre"),
  titre_en: optionalText(100),
  mot_en_valeur_fr: optionalText(40),
  mot_en_valeur_en: optionalText(40),
  intro_fr: optionalText(400),
  intro_en: optionalText(400),
});
export type SkillsSectionInput = z.infer<typeof skillsSectionSchema>;

// Catégorie (table categories_competences)
export const categorieSchema = z.object({
  nom_fr: requiredFr(60, "Le nom"),
  nom_en: optionalText(60),
  icone: iconSchema,
});
export type CategorieInput = z.infer<typeof categorieSchema>;

// Niveaux autorisés (mêmes valeurs que la contrainte CHECK de la base) ; vide = pas de niveau affiché
export const NIVEAUX = [
  { value: "", label: "Aucun niveau affiché" },
  { value: "notions", label: "Notions" },
  { value: "intermediaire", label: "Intermédiaire" },
  { value: "avance", label: "Avancé" },
] as const;

// Compétence (table competences)
export const competenceSchema = z.object({
  nom_fr: requiredFr(80, "Le nom"),
  nom_en: optionalText(80),
  niveau: z.enum(["", "notions", "intermediaire", "avance"], { message: "Niveau non reconnu." }),
  categorie_id: z.number({ message: "Choisissez une catégorie." }).int().positive("Choisissez une catégorie."),
});
export type CompetenceInput = z.infer<typeof competenceSchema>;
