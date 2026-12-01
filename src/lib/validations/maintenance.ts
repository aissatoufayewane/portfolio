import { z } from "zod";

// Mêmes limites que la base (contraintes CHECK de la table « maintenance »)
export const MAINTENANCE_TITRE_MAX = 100;
export const MAINTENANCE_MESSAGE_MAX = 500;

const requis = (max: number, label: string) =>
  z
    .string()
    .trim()
    .min(2, `${label} en français est obligatoire (2 caractères minimum).`)
    .max(max, `${max} caractères maximum.`);
const facultatif = (max: number) => z.string().trim().max(max, `${max} caractères maximum.`);

export const maintenanceSchema = z.object({
  active: z.boolean(),
  titre_fr: requis(MAINTENANCE_TITRE_MAX, "Le titre"),
  titre_en: facultatif(MAINTENANCE_TITRE_MAX),
  message_fr: requis(MAINTENANCE_MESSAGE_MAX, "Le message"),
  message_en: facultatif(MAINTENANCE_MESSAGE_MAX),
  // Date de retour facultative, au format du champ date (AAAA-MM-JJ)
  retour_prevu: z.union([
    z.literal(""),
    z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date invalide.").refine((value) => !Number.isNaN(Date.parse(value)), "Date invalide."),
  ]),
});
export type MaintenanceInput = z.infer<typeof maintenanceSchema>;
