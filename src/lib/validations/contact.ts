import { z } from "zod";

// Schéma UNIQUE du formulaire de contact : utilisé dans le navigateur (React Hook Form)
// ET sur le serveur (Server Action). Les règles ne sont écrites qu'une seule fois.
export const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Votre nom doit contenir au moins 2 caractères.")
    .max(80, "Votre nom ne peut pas dépasser 80 caractères."),
  email: z.string().trim().pipe(z.email("Saisissez une adresse e-mail valide.")),
  message: z
    .string()
    .trim()
    .min(10, "Votre message doit contenir au moins 10 caractères.")
    .max(2000, "Votre message ne peut pas dépasser 2000 caractères."),
  // Champ piège (« honeypot ») : invisible pour les humains, rempli par les robots
  website: z.string().max(200).optional(),
});

export type ContactInput = z.infer<typeof contactSchema>;
