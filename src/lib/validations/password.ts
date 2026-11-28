import { z } from "zod";

export const PASSWORD_MIN = 12;

// Règles du nouveau mot de passe (affichées en direct dans le formulaire, revérifiées par le serveur)
export const PASSWORD_RULES = [
  { id: "longueur", label: `Au moins ${PASSWORD_MIN} caractères`, test: (value: string) => value.length >= PASSWORD_MIN },
  { id: "lettre", label: "Au moins une lettre", test: (value: string) => /\p{L}/u.test(value) },
  { id: "chiffre", label: "Au moins un chiffre", test: (value: string) => /\d/.test(value) },
] as const;

export const passwordChangeSchema = z
  .object({
    actuel: z.string().min(1, "Saisissez votre mot de passe actuel.").max(200),
    nouveau: z
      .string()
      .max(200, "200 caractères maximum.")
      .refine(PASSWORD_RULES[0].test, `Le mot de passe doit contenir au moins ${PASSWORD_MIN} caractères.`)
      .refine(PASSWORD_RULES[1].test, "Le mot de passe doit contenir au moins une lettre.")
      .refine(PASSWORD_RULES[2].test, "Le mot de passe doit contenir au moins un chiffre."),
    confirmation: z.string().max(200),
    deconnecterAutres: z.boolean(),
  })
  .refine((data) => data.nouveau === data.confirmation, {
    message: "Les deux mots de passe ne sont pas identiques.",
    path: ["confirmation"],
  })
  .refine((data) => data.nouveau !== data.actuel, {
    message: "Le nouveau mot de passe doit être différent de l'actuel.",
    path: ["nouveau"],
  });
export type PasswordChangeInput = z.infer<typeof passwordChangeSchema>;
