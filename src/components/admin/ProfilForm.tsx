"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { LoaderCircle, Save, TriangleAlert } from "lucide-react";
import { BilingualField, FormStatus, TextField } from "@/components/admin/forms/fields";
import { ImageUpload } from "@/components/admin/forms/ImageUpload";
import { Button } from "@/components/ui/button";
import { updateProfil } from "@/lib/actions/admin/profil";
import { profilSchema, type ProfilInput } from "@/lib/validations/profil";

type ProfilFormProps = {
  initial: ProfilInput;
  photoUrl: string | null;
};

// Aperçu de l'accroche avec le mot mis en valeur, comme sur le site
function TaglinePreview({ tagline, highlight }: { tagline: string; highlight: string }) {
  if (!tagline) return <span className="text-muted-foreground">Votre accroche apparaîtra ici.</span>;
  if (!highlight || !tagline.includes(highlight)) return <>{tagline}</>;
  const [before, ...rest] = tagline.split(highlight);
  return (
    <>
      {before}
      <em className="text-highlight">{highlight}</em>
      {rest.join(highlight)}
    </>
  );
}

// Formulaire du module Profil et Hero
export function ProfilForm({ initial, photoUrl }: ProfilFormProps) {
  const router = useRouter();
  const [photo, setPhoto] = useState<File | null>(null);
  const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(null);
  const [photoError, setPhotoError] = useState<string | undefined>();

  const {
    register,
    handleSubmit,
    control,
    setError,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<ProfilInput>({ resolver: zodResolver(profilSchema), defaultValues: initial });

  // useWatch : suit la saisie en direct pour l'aperçu de l'accroche
  const accroche = useWatch({ control, name: "accroche_fr" });
  const motEnValeur = useWatch({ control, name: "mot_en_valeur_fr" });
  const highlightMissing = Boolean(motEnValeur?.trim()) && !accroche?.includes(motEnValeur.trim());

  async function onSubmit(values: ProfilInput) {
    setStatus(null);
    setPhotoError(undefined);

    // FormData : permet d'envoyer les textes ET le fichier image en une seule fois
    const formData = new FormData();
    Object.entries(values).forEach(([key, value]) => formData.append(key, value ?? ""));
    if (photo) formData.append("photo", photo);

    const result = await updateProfil(formData);
    setStatus({ ok: result.ok, message: result.message });

    if (result.ok) {
      setPhoto(null);
      router.refresh(); // recharge les données de la page (nouvelle photo enregistrée)
    } else if (result.fieldErrors) {
      for (const [field, messages] of Object.entries(result.fieldErrors)) {
        if (!messages?.[0]) continue;
        if (field === "photo") setPhotoError(messages[0]);
        else setError(field as keyof ProfilInput, { message: messages[0] });
      }
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
      {/* Aperçu en direct */}
      <section aria-labelledby="titre-apercu" className="rounded-xl border bg-card p-5 text-card-foreground sm:p-6">
        <h2 id="titre-apercu" className="mb-3 text-xs font-medium tracking-[0.08em] text-muted-foreground uppercase">
          Aperçu de l&apos;accroche
        </h2>
        <p className="font-heading text-[1.5rem] leading-[1.2] font-medium lg:text-[2rem]">
          <TaglinePreview tagline={accroche ?? ""} highlight={motEnValeur?.trim() ?? ""} />
        </p>
        {highlightMissing && (
          <p className="mt-3 flex items-center gap-2 text-sm text-warning">
            <TriangleAlert className="size-4 shrink-0" aria-hidden="true" />
            Le mot « {motEnValeur.trim()} » n&apos;apparaît pas dans l&apos;accroche : il ne sera pas mis en valeur.
          </p>
        )}
      </section>

      <section aria-labelledby="titre-identite" className="space-y-5 rounded-xl border bg-card p-5 text-card-foreground sm:p-6">
        <h2 id="titre-identite" className="text-[1.25rem] lg:text-[1.375rem]">
          Identité
        </h2>
        <TextField id="nom" label="Nom" registration={register("nom")} error={errors.nom?.message} required />
        <BilingualField
          id="titre"
          label="Titre professionnel"
          hint="Affiché au-dessus de l'accroche et dans le pied de page."
          fr={register("titre_fr")}
          en={register("titre_en")}
          errorFr={errors.titre_fr?.message}
          errorEn={errors.titre_en?.message}
        />
      </section>

      <section aria-labelledby="titre-hero" className="space-y-5 rounded-xl border bg-card p-5 text-card-foreground sm:p-6">
        <h2 id="titre-hero" className="text-[1.25rem] lg:text-[1.375rem]">
          Hero
        </h2>
        <BilingualField
          id="accroche"
          label="Accroche (grand titre)"
          fr={register("accroche_fr")}
          en={register("accroche_en")}
          errorFr={errors.accroche_fr?.message}
          errorEn={errors.accroche_en?.message}
          multiline
          rows={2}
        />
        <BilingualField
          id="mot-en-valeur"
          label="Mot mis en valeur (italique bordeaux)"
          hint="Recopiez exactement un mot de l'accroche. Laissez vide pour ne rien mettre en valeur."
          fr={register("mot_en_valeur_fr")}
          en={register("mot_en_valeur_en")}
          errorFr={errors.mot_en_valeur_fr?.message}
          errorEn={errors.mot_en_valeur_en?.message}
          requiredFr={false}
        />
        <BilingualField
          id="intro"
          label="Présentation courte"
          hint="Le paragraphe sous l'accroche."
          fr={register("intro_fr")}
          en={register("intro_en")}
          errorFr={errors.intro_fr?.message}
          errorEn={errors.intro_en?.message}
          multiline
          rows={3}
        />
      </section>

      <section aria-labelledby="titre-photo" className="space-y-5 rounded-xl border bg-card p-5 text-card-foreground sm:p-6">
        <h2 id="titre-photo" className="text-[1.25rem] lg:text-[1.375rem]">
          Photo
        </h2>
        <ImageUpload
          label="Photo de profil"
          currentUrl={photoUrl}
          currentAlt={initial.photo_alt_fr}
          file={photo}
          onFileChange={setPhoto}
          error={photoError}
          shape="arch"
        />
        <BilingualField
          id="photo-alt"
          label="Texte alternatif de la photo"
          hint="Décrit la photo pour les personnes malvoyantes (obligatoire pour l'accessibilité)."
          fr={register("photo_alt_fr")}
          en={register("photo_alt_en")}
          errorFr={errors.photo_alt_fr?.message}
          errorEn={errors.photo_alt_en?.message}
        />
      </section>

      <div className="sticky bottom-0 z-10 -mx-4 space-y-3 border-t bg-background/90 px-4 py-4 backdrop-blur-md sm:-mx-8 sm:px-8">
        <FormStatus status={status} />
        <div className="flex flex-wrap items-center gap-4">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <LoaderCircle className="animate-spin" aria-hidden="true" />
                Enregistrement…
              </>
            ) : (
              <>
                <Save data-icon="inline-start" aria-hidden="true" />
                Enregistrer
              </>
            )}
          </Button>
          {(isDirty || photo) && !isSubmitting && (
            <span className="text-sm text-muted-foreground">Modifications non enregistrées</span>
          )}
        </div>
      </div>
    </form>
  );
}
