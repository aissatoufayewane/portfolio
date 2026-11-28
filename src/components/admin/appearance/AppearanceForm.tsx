"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Check, LoaderCircle, RotateCcw, Save } from "lucide-react";
import { FormStatus } from "@/components/admin/forms/fields";
import { Button } from "@/components/ui/button";
import { updateApparence } from "@/lib/actions/admin/appearance";
import { APPARENCE_PAR_DEFAUT, COULEURS, POLICES_TEXTE, POLICES_TITRES, THEMES } from "@/lib/appearance";
import { apparenceSchema, type ApparenceInput } from "@/lib/validations/appearance";
import { cn } from "@/lib/utils";

// Groupe de cartes à choix unique (boutons radio accessibles)
function ChoiceGroup<T extends string>({
  legend,
  name,
  value,
  onChange,
  options,
}: {
  legend: string;
  name: string;
  value: T;
  onChange: (value: T) => void;
  options: { value: T; label: string; render: React.ReactNode }[];
}) {
  return (
    <fieldset>
      <legend className="mb-3 text-sm font-medium">{legend}</legend>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {options.map((option) => {
          const checked = value === option.value;
          return (
            <label
              key={option.value}
              className={cn(
                "relative flex cursor-pointer flex-col gap-2 rounded-xl border p-4 transition-colors duration-200 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring",
                checked ? "border-highlight bg-secondary/60" : "hover:bg-secondary/30",
              )}
            >
              <input type="radio" name={name} value={option.value} checked={checked} onChange={() => onChange(option.value)} className="sr-only" />
              {checked && (
                <span className="absolute top-3 right-3 flex size-6 items-center justify-center rounded-full bg-primary text-primary-foreground">
                  <Check className="size-4" aria-hidden="true" />
                </span>
              )}
              <span className="text-sm font-medium">{option.label}</span>
              {option.render}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

// Aperçu en direct : reproduit un titre, un mot en italique et un bouton du site, en clair et en sombre
function Preview({ values }: { values: ApparenceInput }) {
  const couleur = COULEURS[values.couleur_principale];
  const titres = POLICES_TITRES[values.police_titres].cssVar;
  const texte = POLICES_TEXTE[values.police_texte].cssVar;
  const sample = (dark: boolean) => (
    <div className={cn("rounded-xl p-5", dark ? "bg-[#1c1316]" : "border bg-[#f8f1f2]")}>
      <p style={{ fontFamily: texte }} className={cn("mb-2 text-xs font-medium tracking-[0.12em] uppercase")}>
        <span style={{ color: dark ? couleur.accentDark : couleur.accent }}>Référente digitale</span>
      </p>
      <p style={{ fontFamily: titres }} className={cn("mb-2 text-2xl leading-[1.2] font-medium", dark ? "text-[#f3e9eb]" : "text-[#2e1f23]")}>
        Mes <em style={{ color: dark ? couleur.accentDark : couleur.accent }}>projets</em>
      </p>
      <p style={{ fontFamily: texte }} className={cn("mb-4 text-sm", dark ? "text-[#bba5ab]" : "text-[#6e5a60]")}>
        Une sélection de projets menés de la stratégie à la réalisation.
      </p>
      <span
        style={{ fontFamily: texte, backgroundColor: dark ? "#f3e9eb" : couleur.primary, color: dark ? "#1c1316" : "#ffffff" }}
        className="inline-flex h-10 items-center rounded-full px-5 text-sm font-medium"
      >
        Voir mes projets
      </span>
    </div>
  );
  return (
    <div aria-hidden="true" className="grid gap-3 md:grid-cols-2">
      {sample(false)}
      {sample(true)}
    </div>
  );
}

// Module Apparence : couleur principale, polices et thème par défaut, parmi les choix autorisés
export function AppearanceForm({ initial }: { initial: ApparenceInput }) {
  const router = useRouter();
  const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(null);
  const {
    control,
    handleSubmit,
    reset,
    formState: { isSubmitting, isDirty },
  } = useForm<ApparenceInput>({ resolver: zodResolver(apparenceSchema), defaultValues: initial });
  const values = useWatch({ control }) as ApparenceInput;

  async function onSubmit(next: ApparenceInput) {
    setStatus(null);
    const result = await updateApparence(next);
    setStatus({ ok: result.ok, message: result.message });
    if (result.ok) {
      reset(next);
      router.refresh();
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
      <section aria-labelledby="titre-apercu" className="rounded-xl border bg-card p-5 text-card-foreground sm:p-6">
        <h2 id="titre-apercu" className="mb-1 text-[1.25rem] lg:text-[1.375rem]">
          Aperçu
        </h2>
        <p className="mb-4 text-sm text-muted-foreground">Mis à jour en direct, avant d&apos;enregistrer (mode clair et mode sombre).</p>
        <Preview values={values} />
      </section>

      <section className="space-y-8 rounded-xl border bg-card p-5 text-card-foreground sm:p-6">
        <Controller
          control={control}
          name="couleur_principale"
          render={({ field }) => (
            <ChoiceGroup
              legend="Couleur principale"
              name="couleur"
              value={field.value}
              onChange={field.onChange}
              options={Object.entries(COULEURS).map(([key, c]) => ({
                value: key as ApparenceInput["couleur_principale"],
                label: c.label,
                render: (
                  <span className="flex gap-2" aria-hidden="true">
                    {[c.primary, c.accent, c.accentDark].map((hex) => (
                      <span key={hex} className="size-7 rounded-full border" style={{ backgroundColor: hex }} />
                    ))}
                  </span>
                ),
              }))}
            />
          )}
        />
        <Controller
          control={control}
          name="police_titres"
          render={({ field }) => (
            <ChoiceGroup
              legend="Police des titres"
              name="police-titres"
              value={field.value}
              onChange={field.onChange}
              options={Object.entries(POLICES_TITRES).map(([key, p]) => ({
                value: key as ApparenceInput["police_titres"],
                label: p.label,
                render: (
                  <span aria-hidden="true" className="text-2xl leading-tight" style={{ fontFamily: p.cssVar }}>
                    Mes <em>projets</em>
                  </span>
                ),
              }))}
            />
          )}
        />
        <Controller
          control={control}
          name="police_texte"
          render={({ field }) => (
            <ChoiceGroup
              legend="Police du texte"
              name="police-texte"
              value={field.value}
              onChange={field.onChange}
              options={Object.entries(POLICES_TEXTE).map(([key, p]) => ({
                value: key as ApparenceInput["police_texte"],
                label: p.label,
                render: (
                  <span aria-hidden="true" className="text-sm text-muted-foreground" style={{ fontFamily: p.cssVar }}>
                    Gestion de projet, UI/UX et création audiovisuelle.
                  </span>
                ),
              }))}
            />
          )}
        />
        <Controller
          control={control}
          name="theme_par_defaut"
          render={({ field }) => (
            <ChoiceGroup
              legend="Thème à la première visite"
              name="theme"
              value={field.value}
              onChange={field.onChange}
              options={Object.entries(THEMES).map(([key, t]) => ({
                value: key as ApparenceInput["theme_par_defaut"],
                label: t.label,
                render: <span className="text-sm text-muted-foreground">{t.description}</span>,
              }))}
            />
          )}
        />
        <p className="text-xs text-muted-foreground">
          Le visiteur garde toujours son bouton clair / sombre ; son choix est mémorisé et passe avant ce réglage.
        </p>
      </section>

      <div className="sticky bottom-0 z-10 -mx-4 space-y-3 border-t bg-background/90 px-4 py-4 backdrop-blur-md sm:-mx-8 sm:px-8">
        <FormStatus status={status} />
        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" disabled={isSubmitting || !isDirty}>
            {isSubmitting ? <LoaderCircle className="animate-spin" aria-hidden="true" /> : <Save data-icon="inline-start" aria-hidden="true" />}
            Enregistrer
          </Button>
          <Button
            type="button"
            variant="ghost"
            onClick={() => reset(APPARENCE_PAR_DEFAUT, { keepDefaultValues: true })}
          >
            <RotateCcw data-icon="inline-start" aria-hidden="true" />
            Revenir aux réglages d&apos;origine
          </Button>
          {isDirty && !isSubmitting && <span className="text-sm text-muted-foreground">Modifications non enregistrées</span>}
        </div>
      </div>
    </form>
  );
}
