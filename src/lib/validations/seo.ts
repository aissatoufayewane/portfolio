import { z } from "zod";

// Limites conseillées par Google (au-delà, le texte est coupé dans les résultats).
// Les mêmes limites sont imposées par la base (contraintes CHECK de la table « seo »).
export const SEO_TITRE_MAX = 70;
export const SEO_DESCRIPTION_MAX = 170;

const requis = (max: number, label: string) =>
  z
    .string()
    .trim()
    .min(1, `${label} en français est obligatoire.`)
    .max(max, `${max} caractères maximum.`);
const facultatif = (max: number) => z.string().trim().max(max, `${max} caractères maximum.`);

export const seoSchema = z.object({
  titre_fr: requis(SEO_TITRE_MAX, "Le titre"),
  titre_en: facultatif(SEO_TITRE_MAX),
  description_fr: requis(SEO_DESCRIPTION_MAX, "La description"),
  description_en: facultatif(SEO_DESCRIPTION_MAX),
});
export type SeoInput = z.infer<typeof seoSchema>;
