"use client";

import { useEffect, useId, useMemo, useState } from "react";
import { ImageUp, Undo2 } from "lucide-react";
import { FieldError } from "@/components/admin/forms/fields";
import { IMAGE_ACCEPTED_TYPES, IMAGE_MAX_BYTES } from "@/lib/validations/profil";
import { cn } from "@/lib/utils";

type ImageUploadProps = {
  label: string;
  /** Image actuellement enregistrée (adresse publique) */
  currentUrl?: string | null;
  currentAlt: string;
  /** Fichier choisi (ou null pour garder l'image actuelle) */
  file: File | null;
  onFileChange: (file: File | null) => void;
  /** Erreur renvoyée par le serveur */
  error?: string;
  /** Forme de l'aperçu : arche (photo de profil) ou rectangle */
  shape?: "arch" | "rect";
};

// Envoi d'image avec aperçu. Première vérification dans le navigateur (type et poids),
// la vraie vérification est refaite côté serveur sur le contenu du fichier.
export function ImageUpload({
  label,
  currentUrl,
  currentAlt,
  file,
  onFileChange,
  error,
  shape = "rect",
}: ImageUploadProps) {
  const inputId = useId();
  const [clientError, setClientError] = useState<string | null>(null);

  // Aperçu local du fichier choisi ; l'adresse temporaire est libérée quand le fichier change
  const previewUrl = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const shownUrl = file ? previewUrl : currentUrl;

  function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    const selected = event.target.files?.[0] ?? null;
    event.target.value = ""; // permet de choisir à nouveau le même fichier
    if (!selected) return;
    if (!(IMAGE_ACCEPTED_TYPES as readonly string[]).includes(selected.type)) {
      setClientError("Format refusé : choisissez une image JPG, PNG ou WebP.");
      return;
    }
    if (selected.size > IMAGE_MAX_BYTES) {
      setClientError(`Image trop lourde (${(selected.size / 1024 / 1024).toFixed(1)} Mo) : 2 Mo maximum.`);
      return;
    }
    setClientError(null);
    onFileChange(selected);
  }

  const message = clientError ?? error;

  return (
    <div>
      <p className="mb-2 block text-sm font-medium">{label}</p>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div
          className={cn(
            "relative shrink-0 overflow-hidden bg-secondary",
            shape === "arch" ? "aspect-[4/5] w-32 rounded-t-full rounded-b-2xl" : "aspect-video w-48 rounded-lg",
          )}
        >
          {shownUrl ? (
            // eslint-disable-next-line @next/next/no-img-element -- aperçu local (blob:) que next/image ne sait pas optimiser
            <img src={shownUrl} alt={file ? "Aperçu de la nouvelle image" : currentAlt} className="h-full w-full object-cover" />
          ) : (
            <span className="flex h-full items-center justify-center text-xs text-muted-foreground">Aucune image</span>
          )}
        </div>

        <div className="space-y-2">
          <div className="flex flex-wrap gap-2">
            <label
              htmlFor={inputId}
              className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border border-primary px-5 text-sm font-medium text-primary transition-colors duration-200 hover:bg-secondary has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring"
            >
              <ImageUp className="size-4" aria-hidden="true" />
              {shownUrl ? "Changer l'image" : "Choisir une image"}
              <input
                id={inputId}
                type="file"
                accept={IMAGE_ACCEPTED_TYPES.join(",")}
                onChange={handleChange}
                aria-describedby={`${inputId}-hint${message ? ` ${inputId}-error` : ""}`}
                className="sr-only"
              />
            </label>
            {file && (
              <button
                type="button"
                onClick={() => {
                  onFileChange(null);
                  setClientError(null);
                }}
                className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full px-4 text-sm font-medium text-muted-foreground hover:text-foreground"
              >
                <Undo2 className="size-4" aria-hidden="true" />
                Annuler
              </button>
            )}
          </div>
          <p id={`${inputId}-hint`} className="text-xs text-muted-foreground">
            JPG, PNG ou WebP · 2 Mo maximum
            {file && <> · Nouvelle image : {file.name} ({Math.round(file.size / 1024)} Ko), enregistrée au clic sur « Enregistrer »</>}
          </p>
          <FieldError id={`${inputId}-error`} message={message ?? undefined} />
        </div>
      </div>
    </div>
  );
}
