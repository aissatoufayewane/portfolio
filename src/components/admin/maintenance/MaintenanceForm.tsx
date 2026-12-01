"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { LoaderCircle, Save, TriangleAlert } from "lucide-react";
import { BilingualField, FormStatus, TextField } from "@/components/admin/forms/fields";
import { Toggle } from "@/components/admin/forms/Toggle";
import { MaintenanceView } from "@/components/site/pages/MaintenanceView";
import { Button } from "@/components/ui/button";
import { updateMaintenance } from "@/lib/actions/admin/maintenance";
import { getDictionary, type Locale } from "@/lib/i18n";
import { maintenanceSchema, type MaintenanceInput } from "@/lib/validations/maintenance";
import { cn } from "@/lib/utils";

type MaintenanceFormProps = {
  initial: MaintenanceInput;
  name: string;
  email: string;
};

// Module Maintenance : activer / désactiver, textes FR / EN, date de retour, aperçu en direct
export function MaintenanceForm({ initial, name, email }: MaintenanceFormProps) {
  const router = useRouter();
  const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(null);
  const [previewLang, setPreviewLang] = useState<Locale>("fr");

  const {
    register,
    handleSubmit,
    control,
    setError,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<MaintenanceInput>({ resolver: zodResolver(maintenanceSchema), defaultValues: initial });
  const values = useWatch({ control }) as MaintenanceInput;

  async function onSubmit(next: MaintenanceInput) {
    setStatus(null);
    const result = await updateMaintenance(next);
    setStatus({ ok: result.ok, message: result.message });
    if (result.ok) {
      reset(next); // les valeurs enregistrées deviennent la nouvelle référence
      router.refresh();
    } else if (result.fieldErrors) {
      for (const [field, messages] of Object.entries(result.fieldErrors)) {
        if (messages?.[0]) setError(field as keyof MaintenanceInput, { message: messages[0] });
      }
    }
  }

  // Aperçu : l'anglais vide est remplacé par le français, comme sur le site
  const dict = getDictionary(previewLang);
  const pickText = (fr: string | undefined, en: string | undefined) =>
    (previewLang === "en" ? en?.trim() : "") || fr?.trim() || "";

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
      {/* État actuel + interrupteur */}
      <section
        aria-labelledby="titre-etat"
        className={cn(
          "rounded-xl border p-5 sm:p-6",
          initial.active ? "border-warning/50 bg-warning/10" : "bg-card text-card-foreground",
        )}
      >
        <h2 id="titre-etat" className="mb-1 text-[1.25rem] lg:text-[1.375rem]">
          État du site
        </h2>
        <p className="mb-4 flex items-center gap-2 text-sm">
          {initial.active && <TriangleAlert className="size-4 shrink-0 text-warning" aria-hidden="true" />}
          {initial.active
            ? "Le site est actuellement EN MAINTENANCE : les visiteurs voient la page ci-dessous."
            : "Le site est actuellement ouvert normalement aux visiteurs."}
        </p>
        <Controller
          control={control}
          name="active"
          render={({ field }) => (
            <Toggle label="Activer le mode maintenance" checked={field.value} onChange={field.onChange} disabled={isSubmitting} />
          )}
        />
        <p className="text-sm text-muted-foreground">
          Le changement s&apos;applique au clic sur « Enregistrer ». L&apos;Admin reste toujours accessible, et Google est prévenu de ne
          pas enregistrer la page de maintenance.
        </p>
      </section>

      {/* Textes */}
      <section aria-labelledby="titre-textes" className="space-y-5 rounded-xl border bg-card p-5 text-card-foreground sm:p-6">
        <h2 id="titre-textes" className="text-[1.25rem] lg:text-[1.375rem]">
          Textes de la page
        </h2>
        <BilingualField
          id="maintenance-titre"
          label="Titre"
          fr={register("titre_fr")}
          en={register("titre_en")}
          errorFr={errors.titre_fr?.message}
          errorEn={errors.titre_en?.message}
          hint="100 caractères maximum. L'anglais vide = le français s'affiche."
        />
        <BilingualField
          id="maintenance-message"
          label="Message"
          fr={register("message_fr")}
          en={register("message_en")}
          errorFr={errors.message_fr?.message}
          errorEn={errors.message_en?.message}
          hint="500 caractères maximum. Les retours à la ligne sont conservés."
          multiline
          rows={4}
        />
        <div className="max-w-xs">
          <TextField
            id="maintenance-retour"
            label="Date de retour prévue (facultative)"
            type="date"
            registration={register("retour_prevu")}
            error={errors.retour_prevu?.message}
            hint="Laissez vide si vous ne savez pas encore."
          />
        </div>
      </section>

      {/* Aperçu en direct */}
      <section aria-labelledby="titre-apercu" className="rounded-xl border bg-card p-5 text-card-foreground sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id="titre-apercu" className="text-[1.25rem] lg:text-[1.375rem]">
              Aperçu
            </h2>
            <p className="text-sm text-muted-foreground">Mis à jour en direct, avant d&apos;enregistrer.</p>
          </div>
          <div role="group" aria-label="Langue de l'aperçu" className="flex rounded-full border p-1">
            {(["fr", "en"] as const).map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => setPreviewLang(lang)}
                aria-pressed={previewLang === lang}
                className={cn(
                  "min-h-9 min-w-11 cursor-pointer rounded-full px-3 text-sm font-medium uppercase transition-colors duration-200",
                  previewLang === lang ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {lang}
              </button>
            ))}
          </div>
        </div>
        <div aria-hidden="true" className="pointer-events-none overflow-hidden rounded-xl border bg-background">
          <MaintenanceView
            name={name}
            title={pickText(values.titre_fr, values.titre_en) || "Titre de la page"}
            message={pickText(values.message_fr, values.message_en) || "Votre message apparaîtra ici."}
            returnDate={values.retour_prevu || undefined}
            email={email}
            dateLocale={dict.meta.dateLocale}
            labels={dict.maintenance}
          />
        </div>
      </section>

      <div className="sticky bottom-0 z-10 -mx-4 space-y-3 border-t bg-background/90 px-4 py-4 backdrop-blur-md sm:-mx-8 sm:px-8">
        <FormStatus status={status} />
        <div className="flex flex-wrap items-center gap-4">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? <LoaderCircle className="animate-spin" aria-hidden="true" /> : <Save data-icon="inline-start" aria-hidden="true" />}
            {isSubmitting ? "Enregistrement…" : "Enregistrer"}
          </Button>
          {isDirty && !isSubmitting && <span className="text-sm text-muted-foreground">Modifications non enregistrées</span>}
        </div>
      </div>
    </form>
  );
}
