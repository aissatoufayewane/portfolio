"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, useWatch, type UseFormRegisterReturn } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Lightbulb, LoaderCircle, Save, Trash2, Undo2 } from "lucide-react";
import { FIELD_CLASS, FieldError, FormStatus } from "@/components/admin/forms/fields";
import { ImageUpload } from "@/components/admin/forms/ImageUpload";
import { Button } from "@/components/ui/button";
import { updateSeo } from "@/lib/actions/admin/seo";
import { SEO_DESCRIPTION_MAX, SEO_TITRE_MAX, seoSchema, type SeoInput } from "@/lib/validations/seo";
import { cn } from "@/lib/utils";

// Champ avec compteur de caractères : orange à partir de 90 % de la limite, rouge au-delà
function CountedField({
  id,
  label,
  registration,
  value,
  max,
  error,
  required,
  multiline,
  lang,
}: {
  id: string;
  label: string;
  registration: UseFormRegisterReturn;
  value: string;
  max: number;
  error?: string;
  required?: boolean;
  multiline?: boolean;
  lang: string;
}) {
  const length = value.trim().length;
  const tone = length > max ? "text-destructive" : length >= max * 0.9 ? "text-warning" : "text-muted-foreground";
  const common = {
    id,
    lang,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": `${id}-count${error ? ` ${id}-error` : ""}`,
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
      {multiline ? <textarea rows={3} className={cn(FIELD_CLASS, "resize-y")} {...common} /> : <input type="text" className={FIELD_CLASS} {...common} />}
      <p id={`${id}-count`} className={cn("mt-1.5 text-right text-xs tabular-nums", tone)}>
        {length} / {max} caractères
      </p>
      <FieldError id={`${id}-error`} message={error} />
    </div>
  );
}

function Block({ id, title, description, children }: { id: string; title: string; description?: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className="rounded-xl border bg-card p-5 text-card-foreground sm:p-6">
      <h2 id={id} className="mb-1 text-[1.25rem] lg:text-[1.375rem]">
        {title}
      </h2>
      {description && <p className="mb-5 text-sm text-muted-foreground">{description}</p>}
      {children}
    </section>
  );
}

// Coupe un texte trop long comme le fait Google (« … »)
const clip = (text: string, max: number) => (text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text);

type SeoFormProps = {
  initial: SeoInput;
  imageUrl: string | null;
  siteUrl: string;
};

// Module SEO : textes des résultats de recherche et du partage, image de partage, aperçus en direct
export function SeoForm({ initial, imageUrl, siteUrl }: SeoFormProps) {
  const router = useRouter();
  const [image, setImage] = useState<File | null>(null);
  const [removeImage, setRemoveImage] = useState(false);
  const [imageError, setImageError] = useState<string | undefined>();
  const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(null);

  const {
    register,
    handleSubmit,
    control,
    setError,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<SeoInput>({ resolver: zodResolver(seoSchema), defaultValues: initial });
  const values = useWatch({ control }) as SeoInput;

  // Image montrée dans l'aperçu de partage : nouvelle image > image enregistrée (sauf si retirée)
  const localPreview = useMemo(() => (image ? URL.createObjectURL(image) : null), [image]);
  useEffect(() => {
    return () => {
      if (localPreview) URL.revokeObjectURL(localPreview);
    };
  }, [localPreview]);
  const shownImage = localPreview ?? (removeImage ? null : imageUrl);
  const host = siteUrl.replace(/^https?:\/\//, "");

  async function onSubmit(next: SeoInput) {
    setStatus(null);
    setImageError(undefined);
    const formData = new FormData();
    Object.entries(next).forEach(([key, value]) => formData.append(key, value ?? ""));
    if (image) formData.append("image", image);
    else if (removeImage) formData.append("retirer_image", "1");

    const result = await updateSeo(formData);
    setStatus({ ok: result.ok, message: result.message });
    if (result.ok) {
      setImage(null);
      setRemoveImage(false);
      router.refresh();
    } else if (result.fieldErrors) {
      for (const [field, messages] of Object.entries(result.fieldErrors)) {
        if (!messages?.[0]) continue;
        if (field === "image") setImageError(messages[0]);
        else setError(field as keyof SeoInput, { message: messages[0] });
      }
    }
  }

  const titre = values.titre_fr?.trim() || "Titre de votre site";
  const description = values.description_fr?.trim() || "La description de votre site apparaîtra ici.";

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
      <Block id="titre-apercus" title="Aperçus" description="Mis à jour en direct, avant d'enregistrer (version française).">
        <div className="grid gap-4 lg:grid-cols-2">
          <div aria-hidden="true">
            <p className="mb-2 text-xs font-medium tracking-[0.08em] text-muted-foreground uppercase">Résultat Google</p>
            <div className="rounded-xl border bg-background p-4">
              <p className="truncate text-xs text-muted-foreground">{host}</p>
              <p className="mt-1 text-lg leading-snug text-highlight">{clip(titre, 60)}</p>
              <p className="mt-1 text-sm text-muted-foreground">{clip(description, 160)}</p>
            </div>
          </div>
          <div aria-hidden="true">
            <p className="mb-2 text-xs font-medium tracking-[0.08em] text-muted-foreground uppercase">Partage WhatsApp / LinkedIn</p>
            <div className="overflow-hidden rounded-xl border bg-background">
              <div className="aspect-[1.91/1] bg-secondary">
                {shownImage ? (
                  // eslint-disable-next-line @next/next/no-img-element -- aperçu local (blob:) que next/image ne sait pas optimiser
                  <img src={shownImage} alt="" className="h-full w-full object-cover" />
                ) : (
                  <span className="flex h-full items-center justify-center px-4 text-center text-xs text-muted-foreground">
                    Sans image : le lien s&apos;affiche en simple texte
                  </span>
                )}
              </div>
              <div className="p-3">
                <p className="text-xs text-muted-foreground uppercase">{host}</p>
                <p className="truncate text-sm font-medium">{titre}</p>
                <p className="line-clamp-2 text-xs text-muted-foreground">{description}</p>
              </div>
            </div>
          </div>
        </div>
      </Block>

      <Block id="titre-textes" title="Titre et description" description="Ce que Google affiche dans ses résultats et ce qui accompagne votre lien quand vous le partagez.">
        <div className="space-y-5">
          <fieldset className="rounded-xl border p-4 sm:p-5">
            <legend className="px-1 text-sm font-medium">Titre du site</legend>
            <div className="grid gap-4 md:grid-cols-2">
              <CountedField id="titre-fr" label="Français" lang="fr" required registration={register("titre_fr")} value={values.titre_fr ?? ""} max={SEO_TITRE_MAX} error={errors.titre_fr?.message} />
              <CountedField id="titre-en" label="English (facultatif)" lang="en" registration={register("titre_en")} value={values.titre_en ?? ""} max={SEO_TITRE_MAX} error={errors.titre_en?.message} />
            </div>
          </fieldset>
          <fieldset className="rounded-xl border p-4 sm:p-5">
            <legend className="px-1 text-sm font-medium">Description</legend>
            <div className="grid gap-4 md:grid-cols-2">
              <CountedField id="description-fr" label="Français" lang="fr" required multiline registration={register("description_fr")} value={values.description_fr ?? ""} max={SEO_DESCRIPTION_MAX} error={errors.description_fr?.message} />
              <CountedField id="description-en" label="English (facultatif)" lang="en" multiline registration={register("description_en")} value={values.description_en ?? ""} max={SEO_DESCRIPTION_MAX} error={errors.description_en?.message} />
            </div>
          </fieldset>
        </div>
      </Block>

      <Block id="titre-image" title="Image de partage" description="Affichée quand votre lien est partagé (WhatsApp, LinkedIn, Facebook…). Taille conseillée : 1200 × 630 px.">
        <div className="space-y-3">
          <ImageUpload
            label="Image"
            currentUrl={removeImage ? null : imageUrl}
            currentAlt="Image de partage actuelle"
            file={image}
            onFileChange={(file) => {
              setImage(file);
              if (file) setRemoveImage(false);
            }}
            error={imageError}
          />
          {imageUrl && !image && (
            <button
              type="button"
              onClick={() => setRemoveImage((value) => !value)}
              className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full px-4 text-sm font-medium text-muted-foreground hover:text-foreground"
            >
              {removeImage ? <Undo2 className="size-4" aria-hidden="true" /> : <Trash2 className="size-4" aria-hidden="true" />}
              {removeImage ? "Garder l'image actuelle" : "Retirer l'image"}
            </button>
          )}
          {removeImage && <p className="text-sm text-warning">L&apos;image sera retirée au clic sur « Enregistrer ».</p>}
        </div>
      </Block>

      <section aria-labelledby="titre-conseils" className="rounded-xl border bg-secondary/50 p-5 sm:p-6">
        <h2 id="titre-conseils" className="mb-3 flex items-center gap-2 text-[1.125rem]">
          <Lightbulb className="size-5 text-highlight" aria-hidden="true" />
          Conseils
        </h2>
        <ul className="list-disc space-y-1.5 pl-5 text-sm text-muted-foreground">
          <li>Dans le titre, mettez votre nom et votre métier : c&apos;est ce que les recruteurs tapent dans Google.</li>
          <li>La description est une phrase qui donne envie de cliquer : dites ce que vous apportez, pas seulement qui vous êtes.</li>
          <li>Restez sous les limites : au-delà, Google coupe le texte avec « … ».</li>
          <li>Pour l&apos;image, une photo de vous avec votre nom écrit dessus fonctionne très bien.</li>
          <li>Les pages projets utilisent automatiquement leur titre, leur description courte et leur image de couverture (module Projets).</li>
        </ul>
      </section>

      <div className="sticky bottom-0 z-10 -mx-4 space-y-3 border-t bg-background/90 px-4 py-4 backdrop-blur-md sm:-mx-8 sm:px-8">
        <FormStatus status={status} />
        <div className="flex flex-wrap items-center gap-4">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? <LoaderCircle className="animate-spin" aria-hidden="true" /> : <Save data-icon="inline-start" aria-hidden="true" />}
            {isSubmitting ? "Enregistrement…" : "Enregistrer"}
          </Button>
          {(isDirty || image || removeImage) && !isSubmitting && (
            <span className="text-sm text-muted-foreground">Modifications non enregistrées</span>
          )}
        </div>
      </div>
    </form>
  );
}
