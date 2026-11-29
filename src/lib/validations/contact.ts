import { z } from "zod";

export type ContactErrorMessages = {
  nameMin: string;
  nameMax: string;
  email: string;
  messageMin: string;
  messageMax: string;
};

// Schéma UNIQUE du formulaire de contact : utilisé dans le navigateur (React Hook Form)
// ET sur le serveur (Server Action). Les règles ne sont écrites qu'une seule fois ;
// seuls les messages d'erreur changent selon la langue (dictionnaires fr / en).
export function createContactSchema(errors: ContactErrorMessages) {
  return z.object({
    name: z.string().trim().min(2, errors.nameMin).max(80, errors.nameMax),
    email: z.string().trim().pipe(z.email(errors.email)),
    message: z.string().trim().min(10, errors.messageMin).max(2000, errors.messageMax),
    // Champ piège (« honeypot ») : invisible pour les humains, rempli par les robots
    website: z.string().max(200).optional(),
  });
}

export type ContactInput = z.infer<ReturnType<typeof createContactSchema>>;
