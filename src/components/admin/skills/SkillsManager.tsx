"use client";

import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Pencil, Plus, Save, X } from "lucide-react";
import { BilingualField, FIELD_CLASS, FieldError, FormStatus } from "@/components/admin/forms/fields";
import { ConfirmDeleteButton, IconPicker, ReorderButtons } from "@/components/admin/forms/list-controls";
import { useAdminAction } from "@/components/admin/forms/use-admin-action";
import { Button } from "@/components/ui/button";
import {
  deleteCategorie,
  deleteCompetence,
  moveCategorie,
  moveCompetence,
  saveCategorie,
  saveCompetence,
} from "@/lib/actions/admin/skills";
import type { AdminCategorie } from "@/lib/data/admin";
import { getIcon } from "@/lib/icons";
import { categorieSchema, competenceSchema, NIVEAUX, type CategorieInput, type CompetenceInput } from "@/lib/validations/skills";

const LEVEL_LABELS: Record<string, string> = { notions: "Notions", intermediaire: "Intermédiaire", avance: "Avancé" };

type FormProps<T> = {
  initial: T;
  submitLabel: string;
  pending: boolean;
  onSubmit: (values: T) => void;
  onCancel: () => void;
};

function FormButtons({ submitLabel, pending, onCancel }: { submitLabel: string; pending: boolean; onCancel: () => void }) {
  return (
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
  );
}

// Formulaire d'une catégorie (nom bilingue + icône)
function CategorieForm({ initial, submitLabel, pending, onSubmit, onCancel, formKey }: FormProps<CategorieInput> & { formKey: string }) {
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<CategorieInput>({ resolver: zodResolver(categorieSchema), defaultValues: initial });

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4 rounded-xl border border-highlight/40 bg-background p-4">
      <BilingualField
        id={`categorie-${formKey}`}
        label="Nom de la catégorie"
        fr={register("nom_fr")}
        en={register("nom_en")}
        errorFr={errors.nom_fr?.message}
        errorEn={errors.nom_en?.message}
      />
      <Controller
        control={control}
        name="icone"
        render={({ field }) => (
          <IconPicker name={`icone-categorie-${formKey}`} value={field.value} onChange={field.onChange} error={errors.icone?.message} />
        )}
      />
      <FormButtons submitLabel={submitLabel} pending={pending} onCancel={onCancel} />
    </form>
  );
}

// Formulaire d'une compétence (nom bilingue + niveau facultatif + catégorie)
function CompetenceForm({
  initial,
  submitLabel,
  pending,
  onSubmit,
  onCancel,
  formKey,
  categories,
}: FormProps<CompetenceInput> & { formKey: string; categories: AdminCategorie[] }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CompetenceInput>({ resolver: zodResolver(competenceSchema), defaultValues: initial });

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4 rounded-xl border border-highlight/40 bg-background p-4">
      <BilingualField
        id={`competence-${formKey}`}
        label="Nom de la compétence"
        fr={register("nom_fr")}
        en={register("nom_en")}
        errorFr={errors.nom_fr?.message}
        errorEn={errors.nom_en?.message}
      />
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label htmlFor={`niveau-${formKey}`} className="mb-2 block text-sm font-medium">
            Niveau (facultatif)
          </label>
          <select id={`niveau-${formKey}`} className={FIELD_CLASS} {...register("niveau")}>
            {NIVEAUX.map((niveau) => (
              <option key={niveau.value} value={niveau.value}>
                {niveau.label}
              </option>
            ))}
          </select>
          <FieldError id={`niveau-${formKey}-error`} message={errors.niveau?.message} />
        </div>
        <div>
          <label htmlFor={`categorie-select-${formKey}`} className="mb-2 block text-sm font-medium">
            Catégorie
          </label>
          <select
            id={`categorie-select-${formKey}`}
            className={FIELD_CLASS}
            {...register("categorie_id", { valueAsNumber: true })}
          >
            {categories.map((categorie) => (
              <option key={categorie.id} value={categorie.id}>
                {categorie.nom_fr}
              </option>
            ))}
          </select>
          <FieldError id={`categorie-select-${formKey}-error`} message={errors.categorie_id?.message} />
        </div>
      </div>
      <FormButtons submitLabel={submitLabel} pending={pending} onCancel={onCancel} />
    </form>
  );
}

// Gestion des catégories et de leurs compétences
export function SkillsManager({ categories }: { categories: AdminCategorie[] }) {
  // Élément en cours d'édition : « cat-3 », « comp-12 », « new-cat » ou « new-comp-3 »
  const [editing, setEditing] = useState<string | null>(null);
  const { status, setStatus, pending, run } = useAdminAction();

  const open = (key: string) => {
    setStatus(null);
    setEditing(key);
  };
  const close = () => setEditing(null);

  return (
    <div className="space-y-5">
      {categories.map((categorie, catIndex) => {
        const Icon = getIcon(categorie.icone);
        const count = categorie.competences.length;
        return (
          <section
            key={categorie.id}
            aria-label={`Catégorie ${categorie.nom_fr}`}
            className="rounded-xl border bg-card p-4 text-card-foreground sm:p-5"
          >
            {editing === `cat-${categorie.id}` ? (
              <CategorieForm
                formKey={String(categorie.id)}
                initial={{ nom_fr: categorie.nom_fr, nom_en: categorie.nom_en ?? "", icone: categorie.icone as CategorieInput["icone"] }}
                submitLabel="Enregistrer"
                pending={pending}
                onCancel={close}
                onSubmit={(values) => run(() => saveCategorie(values, categorie.id), close)}
              />
            ) : (
              <div className="flex flex-wrap items-center gap-3">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-secondary text-highlight">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="text-[1.125rem] lg:text-[1.25rem]">{categorie.nom_fr}</h3>
                  <p className="text-sm text-muted-foreground">
                    {categorie.nom_en || "Pas de traduction anglaise"} · {count} compétence{count > 1 ? "s" : ""}
                  </p>
                </div>
                <div className="flex items-center">
                  <ReorderButtons
                    itemLabel={categorie.nom_fr}
                    isFirst={catIndex === 0}
                    isLast={catIndex === categories.length - 1}
                    disabled={pending}
                    onMove={(direction) => run(() => moveCategorie(categorie.id, direction))}
                  />
                  <Button variant="ghost" size="icon" aria-label={`Modifier la catégorie « ${categorie.nom_fr} »`} onClick={() => open(`cat-${categorie.id}`)}>
                    <Pencil aria-hidden="true" />
                  </Button>
                  <ConfirmDeleteButton
                    itemLabel={categorie.nom_fr}
                    disabled={pending}
                    title={
                      count === 0
                        ? `Supprimer « ${categorie.nom_fr} » ?`
                        : count === 1
                          ? `Supprimer « ${categorie.nom_fr} » et sa compétence ?`
                          : `Supprimer « ${categorie.nom_fr} » et ses ${count} compétences ?`
                    }
                    description={
                      count > 0
                        ? "La catégorie ET toutes ses compétences seront supprimées définitivement, et disparaîtront du site. Pour garder une compétence, déplacez-la d'abord dans une autre catégorie."
                        : undefined
                    }
                    onConfirm={() => run(() => deleteCategorie(categorie.id))}
                  />
                </div>
              </div>
            )}

            {/* Compétences de la catégorie */}
            <ul className="mt-4 divide-y rounded-lg border">
              {count === 0 && <li className="p-3 text-sm text-muted-foreground">Aucune compétence dans cette catégorie.</li>}
              {categorie.competences.map((competence, index) =>
                editing === `comp-${competence.id}` ? (
                  <li key={competence.id} className="p-3">
                    <CompetenceForm
                      formKey={String(competence.id)}
                      categories={categories}
                      initial={{
                        nom_fr: competence.nom_fr,
                        nom_en: competence.nom_en ?? "",
                        niveau: competence.niveau ?? "",
                        categorie_id: competence.categorie_id,
                      }}
                      submitLabel="Enregistrer"
                      pending={pending}
                      onCancel={close}
                      onSubmit={(values) => run(() => saveCompetence(values, competence.id), close)}
                    />
                  </li>
                ) : (
                  <li key={competence.id} className="flex flex-wrap items-center gap-2 py-2 pr-1 pl-3">
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium">
                        {competence.nom_fr}
                        {competence.niveau && <span className="font-normal text-muted-foreground"> · {LEVEL_LABELS[competence.niveau]}</span>}
                      </span>
                      {competence.nom_en && competence.nom_en !== competence.nom_fr && (
                        <span className="block text-xs text-muted-foreground">{competence.nom_en}</span>
                      )}
                    </span>
                    <div className="flex items-center">
                      <ReorderButtons
                        itemLabel={competence.nom_fr}
                        isFirst={index === 0}
                        isLast={index === count - 1}
                        disabled={pending}
                        onMove={(direction) => run(() => moveCompetence(competence.id, direction))}
                      />
                      <Button variant="ghost" size="icon" aria-label={`Modifier « ${competence.nom_fr} »`} onClick={() => open(`comp-${competence.id}`)}>
                        <Pencil aria-hidden="true" />
                      </Button>
                      <ConfirmDeleteButton
                        itemLabel={competence.nom_fr}
                        disabled={pending}
                        onConfirm={() => run(() => deleteCompetence(competence.id))}
                      />
                    </div>
                  </li>
                ),
              )}
            </ul>

            <div className="mt-3">
              {editing === `new-comp-${categorie.id}` ? (
                <CompetenceForm
                  formKey={`new-${categorie.id}`}
                  categories={categories}
                  initial={{ nom_fr: "", nom_en: "", niveau: "", categorie_id: categorie.id }}
                  submitLabel="Ajouter"
                  pending={pending}
                  onCancel={close}
                  onSubmit={(values) => run(() => saveCompetence(values), close)}
                />
              ) : (
                <Button variant="ghost" onClick={() => open(`new-comp-${categorie.id}`)}>
                  <Plus data-icon="inline-start" aria-hidden="true" />
                  Ajouter une compétence
                  <span className="sr-only"> dans « {categorie.nom_fr} »</span>
                </Button>
              )}
            </div>
          </section>
        );
      })}

      {editing === "new-cat" ? (
        <CategorieForm
          formKey="nouvelle"
          initial={{ nom_fr: "", nom_en: "", icone: "sparkles" }}
          submitLabel="Ajouter la catégorie"
          pending={pending}
          onCancel={close}
          onSubmit={(values) => run(() => saveCategorie(values), close)}
        />
      ) : (
        <Button variant="outline" onClick={() => open("new-cat")}>
          <Plus data-icon="inline-start" aria-hidden="true" />
          Ajouter une catégorie
        </Button>
      )}

      {/* Résultat de la dernière action : affiché en bas de l'écran pour rester visible où que l'on soit */}
      {status && (
        <div className="fixed right-4 bottom-4 left-4 z-40 sm:left-auto sm:w-96">
          <FormStatus status={status} />
        </div>
      )}
    </div>
  );
}
