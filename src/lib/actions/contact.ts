"use server";

import { z } from "zod";
import { contactSchema } from "@/lib/validations/contact";

export type ContactResult =
  | { ok: true; message: string }
  | { ok: false; message: string; fieldErrors?: Record<string, string[]> };

// Server Action : ce code s'exécute UNIQUEMENT sur le serveur.
// Il revalide les données, car la vérification du navigateur peut être contournée.
export async function sendContactMessage(input: unknown): Promise<ContactResult> {
  const parsed = contactSchema.safeParse(input);

  if (!parsed.success) {
    // Messages simples, sans aucun détail technique (REGLES_PROJET.md, section 4)
    return {
      ok: false,
      message: "Certains champs sont incorrects. Vérifiez le formulaire.",
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
    };
  }

  // Anti-spam : si le champ piège est rempli, c'est un robot.
  // On fait semblant d'accepter pour ne pas lui indiquer qu'il a été repéré.
  if (parsed.data.website) {
    return { ok: true, message: "Merci, votre message a bien été envoyé." };
  }

  // PROVISOIRE : l'enregistrement dans la table « messages » de Supabase arrivera à l'étape 9.
  return { ok: true, message: "Merci, votre message a bien été envoyé." };
}
