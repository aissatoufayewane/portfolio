"use server";

import { after } from "next/server";
import { z } from "zod";
import { notifyNewContactMessage } from "@/lib/email/notify-contact";
import { getDictionary, isLocale } from "@/lib/i18n";
import { createPublicClient } from "@/lib/supabase/public";
import { createContactSchema } from "@/lib/validations/contact";

export type ContactResult =
  | { ok: true; message: string }
  | { ok: false; message: string; fieldErrors?: Record<string, string[]> };

// Server Action : ce code s'exécute UNIQUEMENT sur le serveur.
// Il revalide les données, car la vérification du navigateur peut être contournée.
// « locale » vient du navigateur : il est vérifié (fr ou en), sinon le français est utilisé.
export async function sendContactMessage(input: unknown, locale?: unknown): Promise<ContactResult> {
  const texts = getDictionary(isLocale(locale) ? locale : "fr").contactForm;
  const parsed = createContactSchema(texts.errors).safeParse(input);

  if (!parsed.success) {
    // Messages simples, sans aucun détail technique (REGLES_PROJET.md, section 4)
    return {
      ok: false,
      message: texts.invalid,
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
    };
  }

  // Anti-spam : si le champ piège est rempli, c'est un robot.
  // On fait semblant d'accepter pour ne pas lui indiquer qu'il a été repéré.
  if (parsed.data.website) {
    return { ok: true, message: texts.success };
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
    return { ok: false, message: texts.failed };
  }

  // Notification sur Gmail, envoyée APRÈS la réponse au visiteur (after) : il n'attend pas,
  // et si l'envoi échoue, le message reste enregistré dans l'Admin.
  after(() => notifyNewContactMessage(parsed.data));

  return { ok: true, message: texts.success };
}
