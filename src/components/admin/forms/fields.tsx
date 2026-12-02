"use client";

import type { UseFormRegisterReturn } from "react-hook-form";
import { CircleCheck, CircleX } from "lucide-react";
import { cn } from "@/lib/utils";

// ---------------------------------------------------------------------------
// Briques de formulaire réutilisables par tous les modules de l'Admin
// (style des champs : REGLES_DESIGN.md, section 5).
// ---------------------------------------------------------------------------

export const FIELD_CLASS =
  "w-full rounded-lg border bg-background px-4 py-2.5 text-base text-foreground transition-colors duration-200 placeholder:text-muted-foreground focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 aria-invalid:border-destructive";

export function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-2 flex items-center gap-1.5 text-sm text-destructive">
      <CircleX className="size-4 shrink-0" aria-hidden="true" />
      {message}
    </p>
  );
}

type BaseFieldProps = {
  id: string;
  label: string;
  registration: UseFormRegisterReturn;
  error?: string;
  hint?: string;
  required?: boolean;
  multiline?: boolean;
  rows?: number;
  placeholder?: string;
  lang?: string;
  /** Type du champ (adapte le clavier sur téléphone : e-mail, téléphone, adresse web) */
  type?: "text" | "email" | "tel" | "url" | "date";
  autoComplete?: string;
  /** Identifiant d'une liste de suggestions (<datalist>) */
  list?: string;
};

// Champ texte simple ou zone de texte, avec étiquette toujours visible et erreur sous le champ
export function TextField({
  id,
  label,
  registration,
  error,
  hint,
  required,
  multiline,
  rows = 3,
  placeholder,
  lang,
  type = "text",
  autoComplete,
  list,
}: BaseFieldProps) {
  const describedBy = [hint ? `${id}-hint` : null, error ? `${id}-error` : null].filter(Boolean).join(" ") || undefined;
  const common = {
    id,
    lang,
    placeholder,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": describedBy,
    "aria-required": required || undefined,
    ...registration,
  };

  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-medium">
        {label}
        {required && (
          <span className="text-highlight" aria-hidden="true">
            {" "}
            *
          </span>
        )}
      </label>
      {multiline ? (
        <textarea rows={rows} className={cn(FIELD_CLASS, "resize-y")} {...common} />
      ) : (
        <input type={type} autoComplete={autoComplete} list={list} className={FIELD_CLASS} {...common} />
      )}
      {hint && (
        <p id={`${id}-hint`} className="mt-1.5 text-xs text-muted-foreground">
          {hint}
        </p>
      )}
      <FieldError id={`${id}-error`} message={error} />
    </div>
  );
}

type BilingualFieldProps = {
  id: string;
  label: string;
  fr: UseFormRegisterReturn;
  en: UseFormRegisterReturn;
  errorFr?: string;
  errorEn?: string;
  hint?: string;
  /** Le français est-il obligatoire ? (oui par défaut) */
  requiredFr?: boolean;
  multiline?: boolean;
  rows?: number;
};

// Champ bilingue : français à gauche, anglais à droite (empilés sur mobile).
// Le français est obligatoire ; l'anglais facultatif (vide = le français s'affiche sur le site).
export function BilingualField({
  id,
  label,
  fr,
  en,
  errorFr,
  errorEn,
  hint,
  requiredFr = true,
  multiline,
  rows,
}: BilingualFieldProps) {
  return (
    <fieldset className="rounded-xl border p-4 sm:p-5">
      <legend className="px-1 text-sm font-medium">{label}</legend>
      {hint && <p className="mb-3 text-xs text-muted-foreground">{hint}</p>}
      <div className="grid gap-4 md:grid-cols-2">
        <TextField
          id={`${id}-fr`}
          label="Français"
          registration={fr}
          error={errorFr}
          required={requiredFr}
          multiline={multiline}
          rows={rows}
          lang="fr"
        />
        <TextField
          id={`${id}-en`}
          label="English (facultatif)"
          registration={en}
          error={errorEn}
          multiline={multiline}
          rows={rows}
          lang="en"
        />
      </div>
    </fieldset>
  );
}

// Message de succès ou d'erreur après un enregistrement (annoncé aux lecteurs d'écran)
export function FormStatus({ status }: { status: { ok: boolean; message: string } | null }) {
  return (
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
  );
}
