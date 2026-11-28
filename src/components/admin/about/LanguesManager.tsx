"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Languages, Pencil, Plus, Save, X } from "lucide-react";
import { BilingualField, FormStatus } from "@/components/admin/forms/fields";
import { ConfirmDeleteButton, ReorderButtons } from "@/components/admin/forms/list-controls";
import { useAdminAction } from "@/components/admin/forms/use-admin-action";
import { Button } from "@/components/ui/button";
import { deleteLangue, moveLangue, saveLangue } from "@/lib/actions/admin/about";
import type { AdminLangue } from "@/lib/data/admin";
import { langueSchema, type LangueInput } from "@/lib/validations/about";

function LangueForm({
  initial,
  submitLabel,
  pending,
  onSubmit,
  onCancel,
}: {
  initial: LangueInput;
  submitLabel: string;
  pending: boolean;
  onSubmit: (values: LangueInput) => void;
  onCancel: () => void;
}) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LangueInput>({ resolver: zodResolver(langueSchema), defaultValues: initial });
  const key = initial.libelle_fr || "nouvelle";

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4 rounded-xl border border-highlight/40 bg-background p-4">
      <BilingualField
        id={`langue-${key}`}
        label="Langue"
        fr={register("libelle_fr")}
        en={register("libelle_en")}
        errorFr={errors.libelle_fr?.message}
        errorEn={errors.libelle_en?.message}
      />
      <BilingualField
        id={`niveau-${key}`}
        label="Niveau"
        hint="Par exemple : Courant, Intermédiaire, Notions."
        fr={register("niveau_fr")}
        en={register("niveau_en")}
        errorFr={errors.niveau_fr?.message}
        errorEn={errors.niveau_en?.message}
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

// Liste des langues : ajouter, modifier, supprimer (avec confirmation), réordonner
export function LanguesManager({ items }: { items: AdminLangue[] }) {
  const [editing, setEditing] = useState<number | "new" | null>(null);
  const { status, setStatus, pending, run } = useAdminAction();

  return (
    <div className="space-y-4">
      <ul className="divide-y rounded-xl border">
        {items.length === 0 && <li className="p-4 text-sm text-muted-foreground">Aucune langue pour l&apos;instant.</li>}
        {items.map((item, index) =>
          editing === item.id ? (
            <li key={item.id} className="p-3">
              <LangueForm
                initial={{
                  libelle_fr: item.libelle_fr,
                  libelle_en: item.libelle_en ?? "",
                  niveau_fr: item.niveau_fr,
                  niveau_en: item.niveau_en ?? "",
                }}
                submitLabel="Enregistrer"
                pending={pending}
                onCancel={() => setEditing(null)}
                onSubmit={(values) => run(() => saveLangue(values, item.id), () => setEditing(null))}
              />
            </li>
          ) : (
            <li key={item.id} className="flex flex-wrap items-center gap-3 p-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary text-highlight">
                <Languages className="size-5" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-medium">
                  {item.libelle_fr} <span className="font-normal text-muted-foreground">· {item.niveau_fr}</span>
                </span>
                <span className="block text-sm text-muted-foreground">
                  {item.libelle_en ? `${item.libelle_en} · ${item.niveau_en ?? item.niveau_fr}` : "Pas de traduction anglaise"}
                </span>
              </span>
              <div className="flex items-center">
                <ReorderButtons
                  itemLabel={item.libelle_fr}
                  isFirst={index === 0}
                  isLast={index === items.length - 1}
                  disabled={pending}
                  onMove={(direction) => run(() => moveLangue(item.id, direction))}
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
                <ConfirmDeleteButton itemLabel={item.libelle_fr} disabled={pending} onConfirm={() => run(() => deleteLangue(item.id))} />
              </div>
            </li>
          ),
        )}
      </ul>

      {editing === "new" ? (
        <LangueForm
          initial={{ libelle_fr: "", libelle_en: "", niveau_fr: "", niveau_en: "" }}
          submitLabel="Ajouter"
          pending={pending}
          onCancel={() => setEditing(null)}
          onSubmit={(values) => run(() => saveLangue(values), () => setEditing(null))}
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
          Ajouter une langue
        </Button>
      )}

      <FormStatus status={status} />
    </div>
  );
}
