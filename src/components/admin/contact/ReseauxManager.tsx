"use client";

import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ExternalLink, Pencil, Plus, Save, X } from "lucide-react";
import { FIELD_CLASS, FormStatus, TextField } from "@/components/admin/forms/fields";
import { ConfirmDeleteButton, IconPicker, ReorderButtons } from "@/components/admin/forms/list-controls";
import { useAdminAction } from "@/components/admin/forms/use-admin-action";
import { Button } from "@/components/ui/button";
import { deleteLienSocial, moveLienSocial, saveLienSocial } from "@/lib/actions/admin/contact";
import type { AdminLienSocial } from "@/lib/data/admin";
import { getIcon } from "@/lib/icons";
import { lienSocialSchema, RESEAUX_COURANTS, type LienSocialInput } from "@/lib/validations/admin-contact";

function LienForm({
  formKey,
  initial,
  submitLabel,
  pending,
  onSubmit,
  onCancel,
}: {
  formKey: string;
  initial: LienSocialInput;
  submitLabel: string;
  pending: boolean;
  onSubmit: (values: LienSocialInput) => void;
  onCancel: () => void;
}) {
  const [placeholder, setPlaceholder] = useState<string>("https://…");
  const {
    register,
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LienSocialInput>({ resolver: zodResolver(lienSocialSchema), defaultValues: initial });

  // Le menu des réseaux courants pré-remplit le nom et l'icône (modifiables ensuite)
  function applyPreset(name: string) {
    const preset = RESEAUX_COURANTS.find((item) => item.reseau === name);
    if (!preset) return;
    setValue("reseau", preset.reseau === "Autre" ? "" : preset.reseau, { shouldDirty: true });
    setValue("icone", preset.icone, { shouldDirty: true });
    setPlaceholder(preset.exemple);
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4 rounded-xl border border-highlight/40 bg-background p-4">
      <div>
        <label htmlFor={`preset-${formKey}`} className="mb-2 block text-sm font-medium">
          Réseau courant (pour pré-remplir)
        </label>
        <select id={`preset-${formKey}`} className={FIELD_CLASS} defaultValue="" onChange={(e) => applyPreset(e.target.value)}>
          <option value="" disabled>
            Choisir un réseau…
          </option>
          {RESEAUX_COURANTS.map((item) => (
            <option key={item.reseau} value={item.reseau}>
              {item.reseau}
            </option>
          ))}
        </select>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <TextField id={`reseau-${formKey}`} label="Nom du réseau" registration={register("reseau")} error={errors.reseau?.message} required />
        <TextField
          id={`url-${formKey}`}
          label="Adresse du profil"
          type="url"
          placeholder={placeholder}
          registration={register("url")}
          error={errors.url?.message}
          required
        />
      </div>
      <Controller
        control={control}
        name="icone"
        render={({ field }) => <IconPicker name={`icone-reseau-${formKey}`} value={field.value} onChange={field.onChange} error={errors.icone?.message} />}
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

// Réseaux sociaux : affichés dans la section Contact ET dans le pied de page, dans cet ordre
export function ReseauxManager({ liens }: { liens: AdminLienSocial[] }) {
  const [editing, setEditing] = useState<number | "new" | null>(null);
  const { status, setStatus, pending, run } = useAdminAction();
  const open = (key: number | "new") => {
    setStatus(null);
    setEditing(key);
  };

  return (
    <div className="space-y-4">
      <ul className="divide-y rounded-xl border">
        {liens.length === 0 && <li className="p-4 text-sm text-muted-foreground">Aucun réseau pour l&apos;instant.</li>}
        {liens.map((lien, index) => {
          const Icon = getIcon(lien.icone);
          return editing === lien.id ? (
            <li key={lien.id} className="p-3">
              <LienForm
                formKey={String(lien.id)}
                initial={{ reseau: lien.reseau, url: lien.url, icone: lien.icone as LienSocialInput["icone"] }}
                submitLabel="Enregistrer"
                pending={pending}
                onCancel={() => setEditing(null)}
                onSubmit={(values) => run(() => saveLienSocial(values, lien.id), () => setEditing(null))}
              />
            </li>
          ) : (
            <li key={lien.id} className="flex flex-wrap items-center gap-3 p-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary text-highlight">
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-medium">{lien.reseau}</span>
                <a href={lien.url} target="_blank" rel="noopener noreferrer" className="inline-flex max-w-full items-center gap-1 truncate text-sm hover:underline">
                  <span className="truncate">{lien.url.replace(/^https:\/\/(www\.)?/, "")}</span>
                  <ExternalLink className="size-3.5 shrink-0" aria-hidden="true" />
                  <span className="sr-only">(nouvel onglet)</span>
                </a>
              </span>
              <div className="flex items-center">
                <ReorderButtons
                  itemLabel={lien.reseau}
                  isFirst={index === 0}
                  isLast={index === liens.length - 1}
                  disabled={pending}
                  onMove={(direction) => run(() => moveLienSocial(lien.id, direction))}
                />
                <Button variant="ghost" size="icon" aria-label={`Modifier « ${lien.reseau} »`} onClick={() => open(lien.id)}>
                  <Pencil aria-hidden="true" />
                </Button>
                <ConfirmDeleteButton itemLabel={lien.reseau} disabled={pending} onConfirm={() => run(() => deleteLienSocial(lien.id))} />
              </div>
            </li>
          );
        })}
      </ul>

      {editing === "new" ? (
        <LienForm
          formKey="nouveau"
          initial={{ reseau: "", url: "", icone: "link" }}
          submitLabel="Ajouter le réseau"
          pending={pending}
          onCancel={() => setEditing(null)}
          onSubmit={(values) => run(() => saveLienSocial(values), () => setEditing(null))}
        />
      ) : (
        <Button variant="outline" onClick={() => open("new")}>
          <Plus data-icon="inline-start" aria-hidden="true" />
          Ajouter un réseau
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
