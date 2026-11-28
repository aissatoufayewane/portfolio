"use server";

import { z } from "zod";
import { createPublicClient } from "@/lib/supabase/public";
import { contactSchema } from "@/lib/validations/contact";

export type ContactResult =
  | { ok: true; message: string }
  | { ok: false; message: string; fieldErrors?: Record<string, string[]> };

const SUCCESS = "Merci, votre message a bien été envoyé.";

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
    return { ok: true, message: SUCCESS };
  }

  // Enregistrement dans la table « messages » avec la clé publique :
  // la RLS autorise l'envoi, mais jamais la lecture des messages par le public.
  const { error } = await createPublicClient().from("messages").insert({
    nom: parsed.data.name,
    email: parsed.data.email,
    message: parsed.data.message,
  });

  if (error) {
    console.error("[Contact] Enregistrement du message impossible", error);
    return { ok: false, message: "L'envoi a échoué. Réessayez dans quelques instants." };
  }

  return { ok: true, message: SUCCESS };
}
