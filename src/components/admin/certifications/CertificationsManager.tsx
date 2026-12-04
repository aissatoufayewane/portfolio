"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Award, ExternalLink, FileText, FileUp, LoaderCircle, Pencil, Plus, Save, ShieldCheck, Trash2, Undo2, X } from "lucide-react";
import { useAdminHref } from "@/components/admin/AdminPathProvider";
import { BilingualField, FieldError, FormStatus, TextField } from "@/components/admin/forms/fields";
import { ConfirmDeleteButton, ReorderButtons } from "@/components/admin/forms/list-controls";
import { Toggle } from "@/components/admin/forms/Toggle";
import { useAdminAction } from "@/components/admin/forms/use-admin-action";
import { Button } from "@/components/ui/button";
import {
  deleteCertification,
  moveCertification,
  saveCertification,
  setCertificationFlag,
} from "@/lib/actions/admin/certifications";
import type { AdminCertification } from "@/lib/data/admin";
import { ATTESTATION_ACCEPT, ATTESTATION_MAX_BYTES, certificationSchema, type CertificationInput } from "@/lib/validations/certifications";

const formatDate = (value: string) =>
  new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeZone: "UTC" }).format(new Date(`${value}T12:00:00Z`));

const ACCEPTED_TYPES = ["application/pdf", "image/jpeg", "image/png", "image/webp"];

function toInput(item: AdminCertification): CertificationInput {
  return {
    titre_fr: item.titre_fr,
    titre_en: item.titre_en ?? "",
    organisme: item.organisme,
    date_obtention: item.date_obtention,
    lien_verification: item.lien_verification ?? "",
    afficher: item.afficher,
    attestation_publique: item.attestation_publique,
  };
}

const EMPTY: CertificationInput = {
  titre_fr: "",
  titre_en: "",
  organisme: "",
  date_obtention: "",
  lien_verification: "",
  afficher: true,
  attestation_publique: false,
};

function CertificationForm({
  formKey,
  initial,
  existing,
  onDone,
  onCancel,
}: {
  formKey: string;
  initial: CertificationInput;
  existing?: AdminCertification;
  onDone: (message: string) => void;
  onCancel: () => void;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [removeFile, setRemoveFile] = useState(false);
  const [fileError, setFileError] = useState<string | undefined>();
  const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(null);
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<CertificationInput>({ resolver: zodResolver(certificationSchema), defaultValues: initial });
  const hasAttestation = Boolean(file || (existing?.attestation_chemin && !removeFile));

  function handleFile(event: React.ChangeEvent<HTMLInputElement>) {
    const selected = event.target.files?.[0] ?? null;
    event.target.value = "";
    if (!selected) return;
    if (!ACCEPTED_TYPES.includes(selected.type)) {
      setFile(null);
      setFileError("Format refusé : PDF ou image (JPG, PNG, WebP).");
      return;
    }
    if (selected.size > ATTESTATION_MAX_BYTES) {
      setFile(null);
      setFileError(`Fichier trop lourd (${(selected.size / 1024 / 1024).toFixed(1)} Mo) : 4 Mo maximum.`);
      return;
    }
    setFileError(undefined);
    setRemoveFile(false);
    setFile(selected);
  }

  async function onSubmit(values: CertificationInput) {
    setStatus(null);
    const formData = new FormData();
    for (const [key, value] of Object.entries(values)) {
      formData.append(key, typeof value === "boolean" ? (value ? "1" : "0") : value);
    }
    if (file) formData.append("attestation", file);
    else if (removeFile) formData.append("retirer_attestation", "1");

    const result = await saveCertification(formData, existing?.id);
    if (result.ok) {
      onDone(result.message);
      return;
    }
    setStatus({ ok: false, message: result.message });
    for (const [field, messages] of Object.entries(result.fieldErrors ?? {})) {
      if (!messages?.[0]) continue;
      if (field === "attestation") setFileError(messages[0]);
      else setError(field as keyof CertificationInput, { message: messages[0] });
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4 rounded-xl border border-highlight/40 bg-background p-4">
      <BilingualField
        id={`titre-${formKey}`}
        label="Intitulé de la certification"
        hint="Ex. : Google Ateliers Numériques — Les fondamentaux du marketing numérique"
        fr={register("titre_fr")}
        en={register("titre_en")}
        errorFr={errors.titre_fr?.message}
        errorEn={errors.titre_en?.message}
      />
      <div className="grid gap-4 md:grid-cols-2">
        <TextField
          id={`organisme-${formKey}`}
          label="Organisme"
          hint="Ex. : Google, Orange Digital Center, Coursera"
          registration={register("organisme")}
          error={errors.organisme?.message}
          required
        />
        <TextField
          id={`date-${formKey}`}
          label="Date d'obtention"
          type="date"
          registration={register("date_obtention")}
          error={errors.date_obtention?.message}
          required
        />
      </div>
      <TextField
        id={`lien-${formKey}`}
        label="Lien de vérification (facultatif)"
        type="url"
        placeholder="https://"
        hint="L'adresse où un recruteur peut vérifier la certification (Credly, Coursera, Google…)."
        registration={register("lien_verification")}
        error={errors.lien_verification?.message}
      />

      {/* Attestation */}
      <div>
        <p className="mb-2 text-sm font-medium">Attestation ou certificat (facultatif)</p>
        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border border-primary px-5 text-sm font-medium text-primary transition-colors duration-200 hover:bg-secondary has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring">
            <FileUp className="size-4" aria-hidden="true" />
            {hasAttestation ? "Remplacer le fichier" : "Choisir un fichier"}
            <input
              type="file"
              accept={ATTESTATION_ACCEPT}
              onChange={handleFile}
              disabled={isSubmitting}
              aria-describedby={`attestation-${formKey}-hint${fileError ? ` attestation-${formKey}-error` : ""}`}
              className="sr-only"
            />
          </label>
          <span className="min-w-0 truncate text-sm">
            {file
              ? `${file.name} · ${Math.round(file.size / 1024)} Ko`
              : existing?.attestation_chemin && !removeFile
                ? "Une attestation est enregistrée"
                : ""}
          </span>
          {existing?.attestation_chemin && !file && (
            <button
              type="button"
              onClick={() => setRemoveFile((value) => !value)}
              className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full px-4 text-sm font-medium text-muted-foreground hover:text-foreground"
            >
              {removeFile ? <Undo2 className="size-4" aria-hidden="true" /> : <Trash2 className="size-4" aria-hidden="true" />}
              {removeFile ? "Garder l'attestation" : "Retirer l'attestation"}
            </button>
          )}
        </div>
        <p id={`attestation-${formKey}-hint`} className="mt-1.5 text-xs text-muted-foreground">
          PDF ou image (JPG, PNG, WebP) · 4 Mo maximum · rangée dans un stockage privé
        </p>
        {removeFile && <p className="mt-1.5 text-sm text-warning">L&apos;attestation sera supprimée à l&apos;enregistrement.</p>}
        <FieldError id={`attestation-${formKey}-error`} message={fileError} />
      </div>

      <div className="space-y-1 rounded-xl border p-4">
        <Controller
          control={control}
          name="afficher"
          render={({ field }) => <Toggle label="Afficher sur le portfolio" checked={field.value} onChange={field.onChange} />}
        />
        <Controller
          control={control}
          name="attestation_publique"
          render={({ field }) => (
            <Toggle
              label="Attestation consultable par les visiteurs"
              checked={field.value && hasAttestation}
              onChange={field.onChange}
              disabled={!hasAttestation}
            />
          )}
        />
        <p className="text-xs text-muted-foreground">
          Par défaut, l&apos;attestation reste privée : un certificat contient souvent des informations personnelles (numéro, nom
          complet…). Activez ce choix seulement si vous souhaitez que les visiteurs puissent l&apos;ouvrir.
        </p>
      </div>

      <FormStatus status={status} />
      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? <LoaderCircle className="animate-spin" aria-hidden="true" /> : <Save data-icon="inline-start" aria-hidden="true" />}
          {isSubmitting ? "Enregistrement…" : existing ? "Enregistrer" : "Ajouter"}
        </Button>
        <Button type="button" variant="ghost" onClick={onCancel} disabled={isSubmitting}>
          <X data-icon="inline-start" aria-hidden="true" />
          Annuler
        </Button>
      </div>
    </form>
  );
}

// Liste des certifications : ordre, affichage sur le portfolio, attestation, modification, suppression
export function CertificationsManager({ certifications }: { certifications: AdminCertification[] }) {
  const [editing, setEditing] = useState<number | "new" | null>(null);
  const { status, setStatus, pending, run } = useAdminAction();
  const router = useRouter();
  const adminHref = useAdminHref();

  const open = (key: typeof editing) => {
    setStatus(null);
    setEditing(key);
  };
  const done = (message: string) => {
    setEditing(null);
    setStatus({ ok: true, message });
    router.refresh();
  };
  const shownCount = certifications.filter((item) => item.afficher).length;

  return (
    <section aria-labelledby="titre-liste-certifications" className="rounded-xl border bg-card p-5 text-card-foreground sm:p-6">
      <h2 id="titre-liste-certifications" className="mb-1 flex items-center gap-2 text-[1.25rem] lg:text-[1.375rem]">
        <Award className="size-5 text-highlight" aria-hidden="true" />
        Mes certifications
      </h2>
      <p className="mb-4 text-sm text-muted-foreground">
        {shownCount === 0
          ? "Aucune certification affichée : la section n'apparaît pas sur le site."
          : `${shownCount} certification${shownCount > 1 ? "s" : ""} affichée${shownCount > 1 ? "s" : ""} sur le portfolio, dans cet ordre.`}
      </p>

      <ul className="divide-y rounded-xl border">
        {certifications.length === 0 && <li className="p-4 text-sm text-muted-foreground">Aucune certification pour l&apos;instant.</li>}
        {certifications.map((item, index) =>
          editing === item.id ? (
            <li key={item.id} className="p-3">
              <CertificationForm formKey={String(item.id)} initial={toInput(item)} existing={item} onDone={done} onCancel={() => setEditing(null)} />
            </li>
          ) : (
            <li key={item.id} className="flex flex-wrap items-start gap-3 p-3">
              <ReorderButtons
                itemLabel={item.titre_fr}
                isFirst={index === 0}
                isLast={index === certifications.length - 1}
                disabled={pending}
                onMove={(direction) => run(() => moveCertification(item.id, direction))}
              />
              <div className="min-w-0 flex-1">
                <p className="font-medium">{item.titre_fr}</p>
                <p className="text-sm text-muted-foreground">
                  {item.organisme} · obtenue le {formatDate(item.date_obtention)}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                  {item.attestation_chemin && (
                    <a
                      href={adminHref(`/certifications/${item.id}/attestation`)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center gap-1 font-medium hover:underline"
                    >
                      <FileText className="size-4" aria-hidden="true" />
                      Voir l&apos;attestation
                      <span className="sr-only">(nouvel onglet)</span>
                    </a>
                  )}
                  {item.lien_verification && (
                    <a
                      href={item.lien_verification}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center gap-1 font-medium hover:underline"
                    >
                      <ShieldCheck className="size-4" aria-hidden="true" />
                      Lien de vérification
                      <ExternalLink className="size-3.5" aria-hidden="true" />
                      <span className="sr-only">(nouvel onglet)</span>
                    </a>
                  )}
                </div>
                <div className="mt-1 flex flex-wrap gap-x-6">
                  <Toggle
                    label="Afficher sur le portfolio"
                    checked={item.afficher}
                    disabled={pending}
                    onChange={(value) => run(() => setCertificationFlag(item.id, "afficher", value))}
                  />
                  <Toggle
                    label="Attestation consultable"
                    checked={item.attestation_publique}
                    disabled={pending || !item.attestation_chemin}
                    onChange={(value) => run(() => setCertificationFlag(item.id, "attestation_publique", value))}
                  />
                </div>
              </div>
              <div className="flex items-center">
                <Button variant="ghost" size="icon" aria-label={`Modifier « ${item.titre_fr} »`} onClick={() => open(item.id)}>
                  <Pencil aria-hidden="true" />
                </Button>
                <ConfirmDeleteButton
                  itemLabel={item.titre_fr}
                  description="La certification et son attestation seront supprimées définitivement, et disparaîtront du site."
                  disabled={pending}
                  onConfirm={() => run(() => deleteCertification(item.id))}
                />
              </div>
            </li>
          ),
        )}
      </ul>

      <div className="mt-4">
        {editing === "new" ? (
          <CertificationForm formKey="new" initial={EMPTY} onDone={done} onCancel={() => setEditing(null)} />
        ) : (
          <Button variant="outline" onClick={() => open("new")}>
            <Plus data-icon="inline-start" aria-hidden="true" />
            Ajouter une certification
          </Button>
        )}
      </div>

      {status && (
        <div className="fixed right-4 bottom-4 left-4 z-40 sm:left-auto sm:w-96">
          <FormStatus status={status} />
        </div>
      )}
    </section>
  );
}
