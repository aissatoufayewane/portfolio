"use client";

import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Pencil, Plus, Save, X } from "lucide-react";
import { BilingualField, FormStatus } from "@/components/admin/forms/fields";
import { ConfirmDeleteButton, IconPicker, ReorderButtons } from "@/components/admin/forms/list-controls";
import { useAdminAction } from "@/components/admin/forms/use-admin-action";
import { Button } from "@/components/ui/button";
import { deleteCentreInteret, moveCentreInteret, saveCentreInteret } from "@/lib/actions/admin/about";
import type { AdminCentreInteret } from "@/lib/data/admin";
import { getIcon } from "@/lib/icons";
import { centreInteretSchema, type CentreInteretInput } from "@/lib/validations/about";

// Formulaire d'ajout / modification d'un centre d'intérêt
function CentreForm({
  initial,
  submitLabel,
  pending,
  onSubmit,
  onCancel,
}: {
  initial: CentreInteretInput;
  submitLabel: string;
  pending: boolean;
  onSubmit: (values: CentreInteretInput) => void;
  onCancel: () => void;
}) {
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<CentreInteretInput>({ resolver: zodResolver(centreInteretSchema), defaultValues: initial });

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4 rounded-xl border border-highlight/40 bg-background p-4">
      <BilingualField
        id={`centre-${initial.libelle_fr || "nouveau"}`}
        label="Libellé"
        fr={register("libelle_fr")}
        en={register("libelle_en")}
        errorFr={errors.libelle_fr?.message}
        errorEn={errors.libelle_en?.message}
      />
      <Controller
        control={control}
        name="icone"
        render={({ field }) => (
          <IconPicker name={`icone-${initial.libelle_fr || "nouveau"}`} value={field.value} onChange={field.onChange} error={errors.icone?.message} />
        )}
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

// Liste des centres d'intérêt : ajouter, modifier, supprimer (avec confirmation), réordonner
export function CentresInteretManager({ items }: { items: AdminCentreInteret[] }) {
  const [editing, setEditing] = useState<number | "new" | null>(null);
  const { status, setStatus, pending, run } = useAdminAction();

  return (
    <div className="space-y-4">
      <ul className="divide-y rounded-xl border">
        {items.length === 0 && <li className="p-4 text-sm text-muted-foreground">Aucun centre d&apos;intérêt pour l&apos;instant.</li>}
        {items.map((item, index) => {
          const Icon = getIcon(item.icone);
          if (editing === item.id) {
            return (
              <li key={item.id} className="p-3">
                <CentreForm
                  initial={{ libelle_fr: item.libelle_fr, libelle_en: item.libelle_en ?? "", icone: item.icone as CentreInteretInput["icone"] }}
                  submitLabel="Enregistrer"
                  pending={pending}
                  onCancel={() => setEditing(null)}
                  onSubmit={(values) => run(() => saveCentreInteret(values, item.id), () => setEditing(null))}
                />
              </li>
            );
          }
          return (
            <li key={item.id} className="flex flex-wrap items-center gap-3 p-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary text-highlight">
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-medium">{item.libelle_fr}</span>
                <span className="block text-sm text-muted-foreground">{item.libelle_en || "Pas de traduction anglaise"}</span>
              </span>
              <div className="flex items-center">
                <ReorderButtons
                  itemLabel={item.libelle_fr}
                  isFirst={index === 0}
                  isLast={index === items.length - 1}
                  disabled={pending}
                  onMove={(direction) => run(() => moveCentreInteret(item.id, direction))}
                />
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Modifier « ${item.libelle_fr} »`}
                  onClick={() => {
                    setStatus(null);
                    setEditing(item.id);
                  }}
                >
                  <Pencil aria-hidden="true" />
                </Button>
                <ConfirmDeleteButton
                  itemLabel={item.libelle_fr}
                  disabled={pending}
                  onConfirm={() => run(() => deleteCentreInteret(item.id))}
                />
              </div>
            </li>
          );
        })}
      </ul>

      {editing === "new" ? (
        <CentreForm
          initial={{ libelle_fr: "", libelle_en: "", icone: "sparkles" }}
          submitLabel="Ajouter"
          pending={pending}
          onCancel={() => setEditing(null)}
          onSubmit={(values) => run(() => saveCentreInteret(values), () => setEditing(null))}
        />
      ) : (
        <Button
          variant="outline"
          onClick={() => {
            setStatus(null);
            setEditing("new");
          }}
        >
          <Plus data-icon="inline-start" aria-hidden="true" />
          Ajouter un centre d&apos;intérêt
        </Button>
      )}

      <FormStatus status={status} />
    </div>
  );
}
