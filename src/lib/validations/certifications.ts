import { z } from "zod";

// Certifications (mêmes limites que la table « certifications » et le bucket privé « attestations »)
export const ATTESTATION_MAX_BYTES = 4 * 1024 * 1024; // 4 Mo (limite d'envoi de Vercel : 4,5 Mo)
export const ATTESTATION_ACCEPT = "application/pdf,.pdf,image/jpeg,image/png,image/webp";

const optional = (max: number) => z.string().trim().max(max, `${max} caractères maximum.`);

export const certificationSchema = z.object({
  titre_fr: z.string().trim().min(2, "Le titre (français) doit contenir au moins 2 caractères.").max(150, "150 caractères maximum."),
  titre_en: optional(150),
  organisme: z.string().trim().min(2, "L'organisme doit contenir au moins 2 caractères.").max(100, "100 caractères maximum."),
  date_obtention: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Indiquez la date d'obtention.")
    .refine((value) => !Number.isNaN(Date.parse(value)), "Date invalide.")
    .refine((value) => value <= new Date().toISOString().slice(0, 10), "La date ne peut pas être dans le futur."),
  lien_verification: z.union([
    z.literal(""),
    z.string().trim().max(500, "500 caractères maximum.").regex(/^https?:\/\/[^\s]+\.[^\s]+/i, "Indiquez une adresse complète, commençant par https://"),
  ]),
  afficher: z.boolean(),
  attestation_publique: z.boolean(),
});
export type CertificationInput = z.infer<typeof certificationSchema>;

export const CERTIFICATION_FLAGS = ["afficher", "attestation_publique"] as const;
export type CertificationFlag = (typeof CERTIFICATION_FLAGS)[number];
