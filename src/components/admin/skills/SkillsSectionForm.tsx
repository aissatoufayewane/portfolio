"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { LoaderCircle, Save } from "lucide-react";
import { BilingualField, FormStatus } from "@/components/admin/forms/fields";
import { Button } from "@/components/ui/button";
import { updateSkillsSection } from "@/lib/actions/admin/skills";
import { skillsSectionSchema, type SkillsSectionInput } from "@/lib/validations/skills";

// Titre, mot mis en valeur et phrase d'introduction de la section Compétences
export function SkillsSectionForm({ initial }: { initial: SkillsSectionInput }) {
  const router = useRouter();
  const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(null);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<SkillsSectionInput>({ resolver: zodResolver(skillsSectionSchema), defaultValues: initial });

  async function onSubmit(values: SkillsSectionInput) {
    setStatus(null);
    const result = await updateSkillsSection(values);
    setStatus({ ok: result.ok, message: result.message });
    if (result.ok) router.refresh();
    else if (result.fieldErrors) {
      for (const [field, messages] of Object.entries(result.fieldErrors)) {
        if (messages?.[0]) setError(field as keyof SkillsSectionInput, { message: messages[0] });
      }
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      <BilingualField
        id="skills-titre"
        label="Titre de la section"
        fr={register("titre_fr")}
        en={register("titre_en")}
        errorFr={errors.titre_fr?.message}
        errorEn={errors.titre_en?.message}
      />
      <BilingualField
        id="skills-mot"
        label="Mot mis en valeur dans le titre"
        hint="Recopiez exactement un mot du titre (par exemple « compétences »)."
        fr={register("mot_en_valeur_fr")}
        en={register("mot_en_valeur_en")}
        errorFr={errors.mot_en_valeur_fr?.message}
        errorEn={errors.mot_en_valeur_en?.message}
        requiredFr={false}
      />
      <BilingualField
        id="skills-intro"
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
