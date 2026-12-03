"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ExternalLink, LoaderCircle, Save, TriangleAlert } from "lucide-react";
import { BilingualField, FIELD_CLASS, FieldError, FormStatus, TextField } from "@/components/admin/forms/fields";
import { useAdminHref } from "@/components/admin/AdminPathProvider";
import { ImageUpload } from "@/components/admin/forms/ImageUpload";
import { Toggle } from "@/components/admin/forms/Toggle";
import { Button } from "@/components/ui/button";
import { saveProject } from "@/lib/actions/admin/projects";
import { slugify } from "@/lib/slug";
import { projetSchema, type ProjetInput } from "@/lib/validations/projects";

type ProjectFormProps = {
  /** Identifiant du projet (absent pour un nouveau projet) */
  projectId?: string;
  initial: ProjetInput;
  coverUrl: string | null;
};

function Block({ id, title, description, children }: { id: string; title: string; description?: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className="space-y-5 rounded-xl border bg-card p-5 text-card-foreground sm:p-6">
      <div>
        <h2 id={id} className="text-[1.25rem] lg:text-[1.375rem]">
          {title}
        </h2>
        {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      </div>
      {children}
    </section>
  );
}

// Fiche d'un projet : carte, adresse, image de couverture, étude de cas, publication
export function ProjectForm({ projectId, initial, coverUrl }: ProjectFormProps) {
  const router = useRouter();
  const adminHref = useAdminHref();
  const isNew = !projectId;
  const [cover, setCover] = useState<File | null>(null);
  const [coverError, setCoverError] = useState<string | undefined>();
  const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(null);
  // Pour un nouveau projet, le slug suit le titre tant que l'on ne l'a pas modifié à la main
  const [slugTouched, setSlugTouched] = useState(!isNew);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    setError,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<ProjetInput>({ resolver: zodResolver(projetSchema), defaultValues: initial });

  const slug = useWatch({ control, name: "slug" });
  const slugChanged = !isNew && slug !== initial.slug;
  const titleRegistration = register("titre_fr", {
    onChange: (event: React.ChangeEvent<HTMLInputElement>) => {
      if (!slugTouched) setValue("slug", slugify(event.target.value), { shouldValidate: true });
    },
  });

  async function onSubmit(values: ProjetInput) {
    setStatus(null);
    setCoverError(undefined);
    const formData = new FormData();
    Object.entries(values).forEach(([key, value]) => formData.append(key, String(value ?? "")));
    if (cover) formData.append("cover", cover);

    const result = await saveProject(formData, projectId);
    setStatus({ ok: result.ok, message: result.message });

    if (result.ok) {
      setCover(null);
      if (isNew && result.id) router.push(adminHref(`/projets/${result.id}`)); // on continue sur la fiche (étapes)
      else router.refresh();
    } else if (result.fieldErrors) {
      for (const [field, messages] of Object.entries(result.fieldErrors)) {
        if (!messages?.[0]) continue;
        if (field === "cover") setCoverError(messages[0]);
        else setError(field as keyof ProjetInput, { message: messages[0] });
      }
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
      <Link href={adminHref("/projets")} className="inline-flex items-center gap-1 text-sm font-medium no-underline hover:underline">
        <ArrowLeft className="size-4" aria-hidden="true" />
        Retour à la liste des projets
      </Link>

      <Block id="bloc-carte" title="Carte du projet" description="Ce qui s'affiche sur la carte, dans la liste des projets du site.">
        <BilingualField
          id="projet-titre"
          label="Titre"
          fr={titleRegistration}
          en={register("titre_en")}
          errorFr={errors.titre_fr?.message}
          errorEn={errors.titre_en?.message}
        />
        <BilingualField
          id="projet-domaine"
          label="Domaine"
          hint="Le badge de la carte (ex. : Audiovisuel, Identité visuelle, Création web)."
          fr={register("domaine_fr")}
          en={register("domaine_en")}
          errorFr={errors.domaine_fr?.message}
          errorEn={errors.domaine_en?.message}
        />
        <BilingualField
          id="projet-description"
          label="Description courte"
          fr={register("description_courte_fr")}
          en={register("description_courte_en")}
          errorFr={errors.description_courte_fr?.message}
          errorEn={errors.description_courte_en?.message}
          multiline
          rows={2}
        />
        <TextField
          id="projet-outils"
          label="Outils utilisés"
          hint="Séparés par des virgules (ex. : Figma, Balsamiq)."
          registration={register("outils")}
          error={errors.outils?.message}
        />
        <div className="grid gap-4 md:grid-cols-2">
          <TextField
            id="projet-video"
            label="Lien vidéo (facultatif)"
            hint="YouTube ou Vimeo, en https://"
            placeholder="https://www.youtube.com/watch?v=…"
            registration={register("video_url")}
            error={errors.video_url?.message}
          />
          <TextField
            id="projet-demo"
            label="Lien démo / site (facultatif)"
            hint="Adresse complète en https://"
            placeholder="https://…"
            registration={register("demo_url")}
            error={errors.demo_url?.message}
          />
        </div>
      </Block>

      <Block id="bloc-adresse" title="Adresse de la page" description="L'adresse de l'étude de cas sur le site.">
        <div>
          <label htmlFor="projet-slug" className="mb-2 block text-sm font-medium">
            Slug <span className="text-highlight" aria-hidden="true">*</span>
          </label>
          <div className="flex items-stretch overflow-hidden rounded-lg border focus-within:ring-2 focus-within:ring-ring/40">
            <span className="flex items-center bg-muted px-3 text-sm text-muted-foreground">/projets/</span>
            <input
              id="projet-slug"
              type="text"
              aria-required
              aria-invalid={errors.slug ? true : undefined}
              aria-describedby="projet-slug-hint projet-slug-error"
              className={`${FIELD_CLASS} rounded-none border-0 focus-visible:ring-0`}
              {...register("slug", { onChange: () => setSlugTouched(true) })}
            />
          </div>
          <p id="projet-slug-hint" className="mt-1.5 text-xs text-muted-foreground">
            {isNew ? "Proposé automatiquement à partir du titre. " : ""}Lettres minuscules sans accents, chiffres et tirets.
          </p>
          {slugChanged && (
            <p className="mt-2 flex items-center gap-2 text-sm text-warning">
              <TriangleAlert className="size-4 shrink-0" aria-hidden="true" />
              Changer l&apos;adresse rendra inaccessibles les liens déjà partagés vers /projets/{initial.slug}.
            </p>
          )}
          <FieldError id="projet-slug-error" message={errors.slug?.message} />
        </div>
      </Block>

      <Block id="bloc-couverture" title="Image de couverture" description="L'image de la carte et le grand visuel de l'étude de cas.">
        <ImageUpload
          label="Image de couverture"
          currentUrl={coverUrl}
          currentAlt={initial.image_couverture_alt_fr}
          file={cover}
          onFileChange={setCover}
          error={coverError}
          shape="rect"
        />
        <BilingualField
          id="projet-cover-alt"
          label="Texte alternatif de l'image"
          hint="Décrit l'image pour les personnes malvoyantes."
          fr={register("image_couverture_alt_fr")}
          en={register("image_couverture_alt_en")}
          errorFr={errors.image_couverture_alt_fr?.message}
          errorEn={errors.image_couverture_alt_en?.message}
        />
      </Block>

      <Block id="bloc-etude" title="Étude de cas" description="Les textes de la page détail. Laissez vide ce que vous ne voulez pas afficher.">
        <BilingualField
          id="projet-contexte"
          label="Contexte et objectif"
          fr={register("contexte_fr")}
          en={register("contexte_en")}
          errorFr={errors.contexte_fr?.message}
          errorEn={errors.contexte_en?.message}
          requiredFr={false}
          multiline
          rows={4}
        />
        <BilingualField
          id="projet-role"
          label="Mon rôle"
          fr={register("role_fr")}
          en={register("role_en")}
          errorFr={errors.role_fr?.message}
          errorEn={errors.role_en?.message}
          requiredFr={false}
          multiline
          rows={3}
        />
        <BilingualField
          id="projet-resultats"
          label="Livrables et résultats"
          fr={register("resultats_fr")}
          en={register("resultats_en")}
          errorFr={errors.resultats_fr?.message}
          errorEn={errors.resultats_en?.message}
          requiredFr={false}
          multiline
          rows={3}
        />
      </Block>

      <Block id="bloc-publication" title="Publication">
        <div className="flex flex-wrap gap-x-8 gap-y-2">
          <Controller
            control={control}
            name="publie"
            render={({ field }) => <Toggle label="Publié (visible sur le site)" checked={field.value} onChange={field.onChange} />}
          />
          <Controller
            control={control}
            name="phare"
            render={({ field }) => <Toggle label="Projet phare (affiché en premier)" checked={field.value} onChange={field.onChange} />}
          />
        </div>
        {!isNew && initial.publie && (
          <Link
            href={`/projets/${initial.slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-sm font-medium no-underline hover:underline"
          >
            Voir la page sur le site
            <ExternalLink className="size-4" aria-hidden="true" />
            <span className="sr-only">(nouvel onglet)</span>
          </Link>
        )}
      </Block>

      <div className="sticky bottom-0 z-10 -mx-4 space-y-3 border-t bg-background/90 px-4 py-4 backdrop-blur-md sm:-mx-8 sm:px-8">
        <FormStatus status={status} />
        <div className="flex flex-wrap items-center gap-4">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? <LoaderCircle className="animate-spin" aria-hidden="true" /> : <Save data-icon="inline-start" aria-hidden="true" />}
            {isNew ? "Créer le projet" : "Enregistrer"}
          </Button>
          {(isDirty || cover) && !isSubmitting && <span className="text-sm text-muted-foreground">Modifications non enregistrées</span>}
        </div>
      </div>
    </form>
  );
}
