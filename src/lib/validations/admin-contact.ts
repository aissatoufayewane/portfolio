import { z } from "zod";
import { iconSchema } from "@/lib/validations/about";

// « +221 77 277 50 76 » → « +221772775076 » (espaces, points et tirets retirés)
export const normalizePhone = (value: string) => value.replace(/[\s.-]/g, "");

// Coordonnées (table profil) — mêmes règles que la base de données
export const coordonneesSchema = z.object({
  email: z.string().trim().max(254, "Adresse trop longue.").pipe(z.email("Saisissez une adresse e-mail valide.")),
  whatsapp: z
    .string()
    .trim()
    .refine((value) => /^\+[0-9]{8,15}$/.test(normalizePhone(value)), {
      message: "Format international attendu : + suivi de l'indicatif et du numéro (ex. : +221 77 277 50 76).",
    }),
});
export type CoordonneesInput = z.infer<typeof coordonneesSchema>;

// Réseau social (table liens_sociaux)
export const lienSocialSchema = z.object({
  reseau: z.string().trim().min(1, "Le nom du réseau est obligatoire.").max(40, "40 caractères maximum."),
  url: z
    .string()
    .trim()
    .max(500, "Adresse trop longue.")
    .regex(/^https:\/\/[^\s]+\.[^\s]+$/, "L'adresse doit être complète et commencer par https:// (ex. : https://www.linkedin.com/in/…)."),
  icone: iconSchema,
});
export type LienSocialInput = z.infer<typeof lienSocialSchema>;

// Réseaux courants : pré-remplissent le nom et l'icône (icônes génériques : Lucide ne fournit plus les logos de marques)
export const RESEAUX_COURANTS = [
  { reseau: "LinkedIn", icone: "briefcase", exemple: "https://www.linkedin.com/in/votre-profil" },
  { reseau: "Instagram", icone: "camera", exemple: "https://www.instagram.com/votre-compte" },
  { reseau: "Behance", icone: "palette", exemple: "https://www.behance.net/votre-profil" },
  { reseau: "Facebook", icone: "message-circle", exemple: "https://www.facebook.com/votre-page" },
  { reseau: "TikTok", icone: "message-circle", exemple: "https://www.tiktok.com/@votre-compte" },
  { reseau: "YouTube", icone: "video", exemple: "https://www.youtube.com/@votre-chaine" },
  { reseau: "GitHub", icone: "code", exemple: "https://github.com/votre-compte" },
  { reseau: "Autre", icone: "link", exemple: "https://…" },
] as const;
