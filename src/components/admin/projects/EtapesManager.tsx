"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Pencil, Plus, Save, X } from "lucide-react";
import { BilingualField, FormStatus } from "@/components/admin/forms/fields";
import { ConfirmDeleteButton, ReorderButtons } from "@/components/admin/forms/list-controls";
import { useAdminAction } from "@/components/admin/forms/use-admin-action";
import { Button } from "@/components/ui/button";
import { deleteEtape, moveEtape, saveEtape } from "@/lib/actions/admin/projects";
import type { AdminEtape } from "@/lib/data/admin";
import { etapeSchema, type EtapeInput } from "@/lib/validations/projects";

function EtapeForm({
  formKey,
  initial,
  submitLabel,
  pending,
  onSubmit,
  onCancel,
}: {
  formKey: string;
  initial: EtapeInput;
  submitLabel: string;
  pending: boolean;
  onSubmit: (values: EtapeInput) => void;
  onCancel: () => void;
}) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<EtapeInput>({ resolver: zodResolver(etapeSchema), defaultValues: initial });

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4 rounded-xl border border-highlight/40 bg-background p-4">
      <BilingualField
        id={`etape-titre-${formKey}`}
        label="Titre de l'étape"
        fr={register("titre_fr")}
        en={register("titre_en")}
        errorFr={errors.titre_fr?.message}
        errorEn={errors.titre_en?.message}
      />
      <BilingualField
        id={`etape-description-${formKey}`}
        label="Description"
        fr={register("description_fr")}
        en={register("description_en")}
        errorFr={errors.description_fr?.message}
        errorEn={errors.description_en?.message}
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

// Étapes de la démarche d'un projet (affichées 01, 02, 03… dans l'étude de cas)
export function EtapesManager({ projectId, etapes }: { projectId: string; etapes: AdminEtape[] }) {
  const [editing, setEditing] = useState<number | "new" | null>(null);
  const { status, setStatus, pending, run } = useAdminAction();
  const open = (key: number | "new") => {
    setStatus(null);
    setEditing(key);
  };

  return (
    <div className="space-y-4">
      <ol className="divide-y rounded-xl border">
        {etapes.length === 0 && <li className="p-4 text-sm text-muted-foreground">Aucune étape pour l&apos;instant.</li>}
        {etapes.map((etape, index) =>
          editing === etape.id ? (
            <li key={etape.id} className="p-3">
              <EtapeForm
                formKey={String(etape.id)}
                initial={{
                  titre_fr: etape.titre_fr,
                  titre_en: etape.titre_en ?? "",
                  description_fr: etape.description_fr,
                  description_en: etape.description_en ?? "",
                }}
                submitLabel="Enregistrer"
                pending={pending}
                onCancel={() => setEditing(null)}
                onSubmit={(values) => run(() => saveEtape(projectId, values, etape.id), () => setEditing(null))}
              />
            </li>
          ) : (
            <li key={etape.id} className="flex flex-wrap items-start gap-3 p-3">
              <span
                aria-hidden="true"
                className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary font-heading text-highlight"
              >
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-medium">{etape.titre_fr}</span>
                <span className="line-clamp-2 block text-sm text-muted-foreground">{etape.description_fr}</span>
              </span>
              <div className="flex items-center">
                <ReorderButtons
                  itemLabel={etape.titre_fr}
                  isFirst={index === 0}
                  isLast={index === etapes.length - 1}
                  disabled={pending}
                  onMove={(direction) => run(() => moveEtape(projectId, etape.id, direction))}
                />
                <Button variant="ghost" size="icon" aria-label={`Modifier l'étape « ${etape.titre_fr} »`} onClick={() => open(etape.id)}>
                  <Pencil aria-hidden="true" />
                </Button>
                <ConfirmDeleteButton
                  itemLabel={etape.titre_fr}
                  disabled={pending}
                  onConfirm={() => run(() => deleteEtape(projectId, etape.id))}
                />
              </div>
            </li>
          ),
        )}
      </ol>

      {editing === "new" ? (
        <EtapeForm
          formKey="nouvelle"
          initial={{ titre_fr: "", titre_en: "", description_fr: "", description_en: "" }}
          submitLabel="Ajouter l'étape"
          pending={pending}
          onCancel={() => setEditing(null)}
          onSubmit={(values) => run(() => saveEtape(projectId, values), () => setEditing(null))}
        />
      ) : (
        <Button variant="outline" onClick={() => open("new")}>
          <Plus data-icon="inline-start" aria-hidden="true" />
          Ajouter une étape
        </Button>
      )}

      {status && (
        <div className="fixed right-4 bottom-4 left-4 z-40 sm:left-auto sm:w-96">
          <FormStatus status={status} />
        </div>
      )}
    </div>
  );
}
