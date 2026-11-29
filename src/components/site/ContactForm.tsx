"use client";

import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CircleCheck, CircleX, LoaderCircle, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { sendContactMessage } from "@/lib/actions/contact";
import type { Locale } from "@/lib/i18n/locales";
import { createContactSchema, type ContactErrorMessages, type ContactInput } from "@/lib/validations/contact";
import { cn } from "@/lib/utils";

// Style des champs (REGLES_DESIGN.md, section 5) : 44 px minimum, coins 12 px, focus couleur d'accent
const FIELD =
  "w-full rounded-lg border bg-background px-4 py-2.5 text-base text-foreground transition-colors duration-200 placeholder:text-muted-foreground focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 aria-invalid:border-destructive";

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-2 flex items-center gap-1.5 text-sm text-destructive">
      <CircleX className="size-4 shrink-0" aria-hidden="true" />
      {message}
    </p>
  );
}

// Textes du formulaire (dictionnaire de la langue de la page, partie « contactForm »)
export type ContactFormTexts = {
  name: string;
  namePlaceholder: string;
  email: string;
  emailPlaceholder: string;
  message: string;
  messagePlaceholder: string;
  honeypot: string;
  submit: string;
  sending: string;
  failed: string;
  errors: ContactErrorMessages;
};

// Formulaire de contact : validation immédiate dans le navigateur (confort),
// puis revalidation sur le serveur par la Server Action (sécurité).
export function ContactForm({ locale, texts }: { locale: Locale; texts: ContactFormTexts }) {
  const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(null);
  const schema = useMemo(() => createContactSchema(texts.errors), [texts.errors]);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ContactInput>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", email: "", message: "", website: "" },
  });

  async function onSubmit(data: ContactInput) {
    setStatus(null);
    try {
      const result = await sendContactMessage(data, locale);
      if (result.ok) {
        reset();
      } else if (result.fieldErrors) {
        // Erreurs renvoyées par le serveur : affichées sous les bons champs
        for (const [field, messages] of Object.entries(result.fieldErrors)) {
          if (messages?.[0]) setError(field as keyof ContactInput, { message: messages[0] });
        }
      }
      setStatus({ ok: result.ok, message: result.message });
    } catch {
      setStatus({ ok: false, message: texts.failed });
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      <div>
        <label htmlFor="contact-name" className="mb-2 block text-sm font-medium">
          {texts.name}
        </label>
        <input
          id="contact-name"
          type="text"
          autoComplete="name"
          placeholder={texts.namePlaceholder}
          aria-invalid={errors.name ? true : undefined}
          aria-describedby={errors.name ? "contact-name-error" : undefined}
          className={FIELD}
          {...register("name")}
        />
        <FieldError id="contact-name-error" message={errors.name?.message} />
      </div>

      <div>
        <label htmlFor="contact-email" className="mb-2 block text-sm font-medium">
          {texts.email}
        </label>
        <input
          id="contact-email"
          type="email"
          autoComplete="email"
          placeholder={texts.emailPlaceholder}
          aria-invalid={errors.email ? true : undefined}
          aria-describedby={errors.email ? "contact-email-error" : undefined}
          className={FIELD}
          {...register("email")}
        />
        <FieldError id="contact-email-error" message={errors.email?.message} />
      </div>

      <div>
        <label htmlFor="contact-message" className="mb-2 block text-sm font-medium">
          {texts.message}
        </label>
        <textarea
          id="contact-message"
          rows={5}
          placeholder={texts.messagePlaceholder}
          aria-invalid={errors.message ? true : undefined}
          aria-describedby={errors.message ? "contact-message-error" : undefined}
          className={cn(FIELD, "min-h-32 resize-y")}
          {...register("message")}
        />
        <FieldError id="contact-message-error" message={errors.message?.message} />
      </div>

      {/* Champ piège anti-spam : hors de l'écran, ignoré par le clavier et les lecteurs d'écran */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="contact-website">{texts.honeypot}</label>
        <input id="contact-website" type="text" tabIndex={-1} autoComplete="off" {...register("website")} />
      </div>

      <Button type="submit" disabled={isSubmitting} className="w-full sm:w-auto">
        {isSubmitting ? (
          <>
            <LoaderCircle className="animate-spin" aria-hidden="true" />
            {texts.sending}
          </>
        ) : (
          <>
            {texts.submit}
            <Send data-icon="inline-end" aria-hidden="true" />
          </>
        )}
      </Button>

      {/* Zone annoncée par les lecteurs d'écran quand son contenu change */}
      <div role="status" aria-live="polite">
        {status && (
          <p
            className={cn(
              "flex items-center gap-2 rounded-lg px-4 py-3 text-sm",
              status.ok ? "bg-success/10 text-success" : "bg-destructive/10 text-destructive",
            )}
          >
            {status.ok ? (
              <CircleCheck className="size-4 shrink-0" aria-hidden="true" />
            ) : (
              <CircleX className="size-4 shrink-0" aria-hidden="true" />
            )}
            {status.message}
          </p>
        )}
      </div>
    </form>
  );
}
