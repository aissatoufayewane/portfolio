import { z } from "zod";

// Schéma unique du formulaire de connexion (navigateur + serveur)
export const loginSchema = z.object({
  email: z.string().trim().pipe(z.email("Saisissez une adresse e-mail valide.")),
  password: z.string().min(1, "Saisissez votre mot de passe.").max(200),
});

export type LoginInput = z.infer<typeof loginSchema>;
