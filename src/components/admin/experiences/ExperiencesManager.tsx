"use client";

import { useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { BriefcaseBusiness, GraduationCap, Pencil, Plus, Save, X } from "lucide-react";
import { BilingualField, FIELD_CLASS, FieldError, FormStatus, TextField } from "@/components/admin/forms/fields";
import { ConfirmDeleteButton } from "@/components/admin/forms/list-controls";
import { useAdminAction } from "@/components/admin/forms/use-admin-action";
import { Button } from "@/components/ui/button";
import { deleteExperience, saveExperience } from "@/lib/actions/admin/experiences";
import type { AdminExperience } from "@/lib/data/admin";
import { experienceSchema, type ExperienceInput } from "@/lib/validations/experiences";
import { cn } from "@/lib/utils";

// « 2022-09-01 » → « sept. 2022 »
const formatMonth = (date: string) =>
  new Intl.DateTimeFormat("fr-FR", { month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`));

function toInput(item: AdminExperience): ExperienceInput {
  return {
    type: item.type,
    intitule_fr: item.intitule_fr,
    intitule_en: item.intitule_en ?? "",
    organisation: item.organisation,
    date_debut: item.date_debut.slice(0, 7),
    en_cours: !item.date_fin,
    date_fin: item.date_fin ? item.date_fin.slice(0, 7) : "",
    description_fr: item.description_fr ?? "",
    description_en: item.description_en ?? "",
  };
}

function ExperienceForm({
  formKey,
  initial,
  submitLabel,
  pending,
  onSubmit,
  onCancel,
}: {
  formKey: string;
  initial: ExperienceInput;
  submitLabel: string;
  pending: boolean;
  onSubmit: (values: ExperienceInput) => void;
  onCancel: () => void;
}) {
  const {
    register,
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<ExperienceInput>({ resolver: zodResolver(experienceSchema), defaultValues: initial });
  const enCours = useWatch({ control, name: "en_cours" });

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4 rounded-xl border border-highlight/40 bg-background p-4">
      <fieldset>
        <legend className="mb-2 text-sm font-medium">Type</legend>
        <Controller
          control={control}
          name="type"
          render={({ field }) => (
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { value: "experience", label: "Expérience", Icon: BriefcaseBusiness },
                  { value: "formation", label: "Formation", Icon: GraduationCap },
                ] as const
              ).map(({ value, label, Icon }) => (
                <label
                  key={value}
                  className={cn(
                    "inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors duration-200 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring",
                    field.value === value ? "border-highlight bg-secondary text-secondary-foreground" : "text-muted-foreground hover:bg-secondary/60",
                  )}
                >
                  <input
                    type="radio"
                    name={`type-${formKey}`}
                    value={value}
                    checked={field.value === value}
                    onChange={() => field.onChange(value)}
                    className="sr-only"
                  />
                  <Icon className="size-4" aria-hidden="true" />
                  {label}
                </label>
              ))}
            </div>
          )}
        />
      </fieldset>

      <BilingualField
        id={`intitule-${formKey}`}
        label="Intitulé"
        hint="Le poste ou le diplôme (ex. : Conseillère support client, Master Réseaux et Télécommunications)."
        fr={register("intitule_fr")}
        en={register("intitule_en")}
        errorFr={errors.intitule_fr?.message}
        errorEn={errors.intitule_en?.message}
      />
      <TextField
        id={`organisation-${formKey}`}
        label="Organisation"
        hint="L'entreprise ou l'école, et la ville (ex. : Wave Digital Finance, Dakar)."
        registration={register("organisation")}
        error={errors.organisation?.message}
        required
      />

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label htmlFor={`debut-${formKey}`} className="mb-2 block text-sm font-medium">
            Date de début <span className="text-highlight" aria-hidden="true">*</span>
          </label>
          <input
            id={`debut-${formKey}`}
            type="month"
            aria-invalid={errors.date_debut ? true : undefined}
            aria-describedby={`debut-${formKey}-error`}
            className={FIELD_CLASS}
            {...register("date_debut")}
          />
          <FieldError id={`debut-${formKey}-error`} message={errors.date_debut?.message} />
        </div>
        <div>
          <label htmlFor={`fin-${formKey}`} className="mb-2 block text-sm font-medium">
            Date de fin
          </label>
          <input
            id={`fin-${formKey}`}
            type="month"
            disabled={enCours}
            aria-invalid={errors.date_fin ? true : undefined}
            aria-describedby={`fin-${formKey}-error`}
            className={cn(FIELD_CLASS, enCours && "opacity-50")}
            {...register("date_fin")}
          />
          <label className="mt-2 inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm">
            <input
              type="checkbox"
              className="size-4 accent-[var(--primary)]"
              {...register("en_cours", {
                onChange: (event: React.ChangeEvent<HTMLInputElement>) => {
                  if (event.target.checked) setValue("date_fin", "");
                },
              })}
            />
            En cours (pas de date de fin)
          </label>
          <FieldError id={`fin-${formKey}-error`} message={errors.date_fin?.message} />
        </div>
      </div>

      <BilingualField
        id={`description-${formKey}`}
        label="Description (facultative)"
        fr={register("description_fr")}
        en={register("description_en")}
        errorFr={errors.description_fr?.message}
        errorEn={errors.description_en?.message}
        requiredFr={false}
        multiline
        rows={3}
      />

      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={pending}>
          <Save data-icon="inline-start" aria-hidden="true" />
          {submitLabel}
        </Button>
        <Button type="button" variant="ghost" onClick={onCancel}>
          <X data-icon="inline-start" aria-hidden="true" />
          Annuler
        </Button>
      </div>
    </form>
  );
}

// Les deux listes du parcours (Expériences / Formations), triées par date comme sur le site
export function ExperiencesManager({ experiences }: { experiences: AdminExperience[] }) {
  const [editing, setEditing] = useState<number | "new-experience" | "new-formation" | null>(null);
  const { status, setStatus, pending, run } = useAdminAction();
  const open = (key: typeof editing) => {
    setStatus(null);
    setEditing(key);
  };
  const close = () => setEditing(null);

  const groups = [
    { type: "experience" as const, title: "Expériences", addLabel: "Ajouter une expérience", Icon: BriefcaseBusiness },
    { type: "formation" as const, title: "Formations", addLabel: "Ajouter une formation", Icon: GraduationCap },
  ];

  return (
    <div className="space-y-6">
      {groups.map(({ type, title, addLabel, Icon }) => {
        const items = experiences.filter((item) => item.type === type);
        const newKey = type === "experience" ? "new-experience" : "new-formation";
        return (
          <section key={type} aria-labelledby={`liste-${type}`} className="rounded-xl border bg-card p-5 text-card-foreground sm:p-6">
            <h2 id={`liste-${type}`} className="mb-4 flex items-center gap-2 text-[1.25rem] lg:text-[1.375rem]">
              <Icon className="size-5 text-highlight" aria-hidden="true" />
              {title}
            </h2>
            <ul className="divide-y rounded-xl border">
              {items.length === 0 && <li className="p-4 text-sm text-muted-foreground">Rien pour l&apos;instant.</li>}
              {items.map((item) =>
                editing === item.id ? (
                  <li key={item.id} className="p-3">
                    <ExperienceForm
                      formKey={String(item.id)}
                      initial={toInput(item)}
                      submitLabel="Enregistrer"
                      pending={pending}
                      onCancel={close}
                      onSubmit={(values) => run(() => saveExperience(values, item.id), close)}
                    />
                  </li>
                ) : (
                  <li key={item.id} className="flex flex-wrap items-start gap-3 p-3">
                    <div className="min-w-0 flex-1">
                      <p className="flex flex-wrap items-center gap-2 text-sm text-highlight">
                        {formatMonth(item.date_debut)} – {item.date_fin ? formatMonth(item.date_fin) : "aujourd'hui"}
                        {!item.date_fin && (
                          <span className="rounded-full bg-secondary px-2 py-0.5 text-xs font-medium text-secondary-foreground">En cours</span>
                        )}
                      </p>
                      <p className="font-medium">{item.intitule_fr}</p>
                      <p className="text-sm text-muted-foreground">{item.organisation}</p>
                    </div>
                    <div className="flex items-center">
                      <Button variant="ghost" size="icon" aria-label={`Modifier « ${item.intitule_fr} »`} onClick={() => open(item.id)}>
                        <Pencil aria-hidden="true" />
                      </Button>
                      <ConfirmDeleteButton
                        itemLabel={item.intitule_fr}
                        disabled={pending}
                        onConfirm={() => run(() => deleteExperience(item.id))}
                      />
                    </div>
                  </li>
                ),
              )}
            </ul>
            <div className="mt-4">
              {editing === newKey ? (
                <ExperienceForm
                  formKey={newKey}
                  initial={{
                    type,
                    intitule_fr: "",
                    intitule_en: "",
                    organisation: "",
                    date_debut: "",
                    en_cours: false,
                    date_fin: "",
                    description_fr: "",
                    description_en: "",
                  }}
                  submitLabel="Ajouter"
                  pending={pending}
                  onCancel={close}
                  onSubmit={(values) => run(() => saveExperience(values), close)}
                />
              ) : (
                <Button variant="outline" onClick={() => open(newKey)}>
                  <Plus data-icon="inline-start" aria-hidden="true" />
                  {addLabel}
                </Button>
              )}
            </div>
          </section>
        );
      })}

      {status && (
        <div className="fixed right-4 bottom-4 left-4 z-40 sm:left-auto sm:w-96">
          <FormStatus status={status} />
        </div>
      )}
    </div>
  );
}
