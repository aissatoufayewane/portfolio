"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { LoaderCircle, Save } from "lucide-react";
import { BilingualField, FormStatus } from "@/components/admin/forms/fields";
import { Button } from "@/components/ui/button";
import { updateAboutSection } from "@/lib/actions/admin/about";
import { aboutSectionSchema, type AboutSectionInput } from "@/lib/validations/about";

// Titre de la section « À propos » et texte « Qui je suis »
export function AboutSectionForm({ initial }: { initial: AboutSectionInput }) {
  const router = useRouter();
  const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(null);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<AboutSectionInput>({ resolver: zodResolver(aboutSectionSchema), defaultValues: initial });

  async function onSubmit(values: AboutSectionInput) {
    setStatus(null);
    const result = await updateAboutSection(values);
    setStatus({ ok: result.ok, message: result.message });
    if (result.ok) router.refresh();
    else if (result.fieldErrors) {
      for (const [field, messages] of Object.entries(result.fieldErrors)) {
        if (messages?.[0]) setError(field as keyof AboutSectionInput, { message: messages[0] });
      }
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      <BilingualField
        id="about-titre"
        label="Titre de la section"
        fr={register("titre_fr")}
        en={register("titre_en")}
        errorFr={errors.titre_fr?.message}
        errorEn={errors.titre_en?.message}
      />
      <BilingualField
        id="about-mot"
        label="Mot mis en valeur dans le titre"
        hint="Recopiez exactement un mot du titre (par exemple « moi »)."
        fr={register("mot_en_valeur_fr")}
        en={register("mot_en_valeur_en")}
        errorFr={errors.mot_en_valeur_fr?.message}
        errorEn={errors.mot_en_valeur_en?.message}
        requiredFr={false}
      />
      <BilingualField
        id="about-presentation"
        label="Qui je suis"
        hint="Le texte de la grande carte de la section À propos."
        fr={register("presentation_fr")}
        en={register("presentation_en")}
        errorFr={errors.presentation_fr?.message}
        errorEn={errors.presentation_en?.message}
        multiline
        rows={7}
      />
      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? (
            <LoaderCircle className="animate-spin" aria-hidden="true" />
          ) : (
            <Save data-icon="inline-start" aria-hidden="true" />
          )}
          Enregistrer
        </Button>
        <div className="flex-1">
          <FormStatus status={status} />
        </div>
      </div>
    </form>
  );
}
