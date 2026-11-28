"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { LoaderCircle, Save } from "lucide-react";
import { BilingualField, FormStatus } from "@/components/admin/forms/fields";
import { Button } from "@/components/ui/button";
import type { AdminActionResult } from "@/lib/actions/admin/result";
import { skillsSectionSchema as sectionTextSchema, type SkillsSectionInput as SectionTextInput } from "@/lib/validations/skills";

export type { SectionTextInput };

// Formulaire générique « titre + mot mis en valeur + introduction » d'une section du site.
// L'action serveur à appeler est passée en paramètre (une par section).
export function SectionTextForm({
  idPrefix,
  initial,
  action,
  titleHint,
}: {
  idPrefix: string;
  initial: SectionTextInput;
  action: (values: SectionTextInput) => Promise<AdminActionResult>;
  titleHint?: string;
}) {
  const router = useRouter();
  const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(null);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<SectionTextInput>({ resolver: zodResolver(sectionTextSchema), defaultValues: initial });

  async function onSubmit(values: SectionTextInput) {
    setStatus(null);
    const result = await action(values);
    setStatus({ ok: result.ok, message: result.message });
    if (result.ok) router.refresh();
    else if (result.fieldErrors) {
      for (const [field, messages] of Object.entries(result.fieldErrors)) {
        if (messages?.[0]) setError(field as keyof SectionTextInput, { message: messages[0] });
      }
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      <BilingualField
        id={`${idPrefix}-titre`}
        label="Titre de la section"
        fr={register("titre_fr")}
        en={register("titre_en")}
        errorFr={errors.titre_fr?.message}
        errorEn={errors.titre_en?.message}
      />
      <BilingualField
        id={`${idPrefix}-mot`}
        label="Mot mis en valeur dans le titre"
        hint={titleHint ?? "Recopiez exactement un mot du titre."}
        fr={register("mot_en_valeur_fr")}
        en={register("mot_en_valeur_en")}
        errorFr={errors.mot_en_valeur_fr?.message}
        errorEn={errors.mot_en_valeur_en?.message}
        requiredFr={false}
      />
      <BilingualField
        id={`${idPrefix}-intro`}
        label="Phrase d'introduction"
        fr={register("intro_fr")}
        en={register("intro_en")}
        errorFr={errors.intro_fr?.message}
        errorEn={errors.intro_en?.message}
        requiredFr={false}
        multiline
        rows={2}
      />
      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? <LoaderCircle className="animate-spin" aria-hidden="true" /> : <Save data-icon="inline-start" aria-hidden="true" />}
          Enregistrer
        </Button>
        <div className="flex-1">
          <FormStatus status={status} />
        </div>
      </div>
    </form>
  );
}
