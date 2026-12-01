"use client";

import { useId, useState } from "react";
import { useRouter } from "next/navigation";
import { ExternalLink, FileText, FileUp, LoaderCircle, ShieldAlert, Upload, X } from "lucide-react";
import { FieldError, FormStatus } from "@/components/admin/forms/fields";
import { ConfirmDeleteButton } from "@/components/admin/forms/list-controls";
import { Toggle } from "@/components/admin/forms/Toggle";
import { Button } from "@/components/ui/button";
import { removeCv, replaceCv, setCvVisibility } from "@/lib/actions/admin/cv";

const MAX_BYTES = 4 * 1024 * 1024; // 4 Mo

const formatDate = (value: string) =>
  new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeStyle: "short", timeZone: "Africa/Dakar" }).format(new Date(value));

// Module CV : CV actuel, affichage sur le site (activer / désactiver), remplacement (PDF vérifié par le serveur), suppression
export function CvManager({
  cvUrl,
  cvActif,
  uploadedAt,
  size,
  downloadName,
}: {
  cvUrl: string | null;
  cvActif: boolean;
  uploadedAt: string | null;
  size: number | null;
  downloadName: string;
}) {
  const router = useRouter();
  const inputId = useId();
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | undefined>();
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(null);

  function handleSelect(event: React.ChangeEvent<HTMLInputElement>) {
    const selected = event.target.files?.[0] ?? null;
    event.target.value = "";
    setStatus(null);
    if (!selected) return;
    // Première vérification dans le navigateur ; le serveur revérifie le contenu réel du fichier
    if (selected.type !== "application/pdf" && !selected.name.toLowerCase().endsWith(".pdf")) {
      setFile(null);
      setFileError("Format refusé : choisissez un fichier PDF.");
      return;
    }
    if (selected.size > MAX_BYTES) {
      setFile(null);
      setFileError(`Fichier trop lourd (${(selected.size / 1024 / 1024).toFixed(1)} Mo) : 4 Mo maximum.`);
      return;
    }
    setFileError(undefined);
    setFile(selected);
  }

  async function send() {
    if (!file) return;
    setBusy(true);
    setStatus(null);
    const formData = new FormData();
    formData.append("file", file);
    const result = await replaceCv(formData);
    setBusy(false);
    setStatus({ ok: result.ok, message: result.message });
    if (result.ok) {
      setFile(null);
      router.refresh();
    } else {
      setFileError(result.message);
    }
  }

  // Message affiché sous le CV actuel (activer / désactiver, supprimer)
  const [currentStatus, setCurrentStatus] = useState<{ ok: boolean; message: string } | null>(null);

  async function toggleVisibility(visible: boolean) {
    setBusy(true);
    setCurrentStatus(null);
    const result = await setCvVisibility(visible);
    setBusy(false);
    setCurrentStatus({ ok: result.ok, message: result.message });
    if (result.ok) router.refresh();
  }

  async function remove() {
    setBusy(true);
    setCurrentStatus(null);
    const result = await removeCv();
    setBusy(false);
    setCurrentStatus({ ok: result.ok, message: result.message });
    if (result.ok) router.refresh();
  }

  return (
    <div className="space-y-6">
      {/* Rappel : données personnelles d'autres personnes (règle 7 du brief) */}
      <p className="flex gap-3 rounded-xl border border-warning/40 bg-warning/10 p-4 text-sm">
        <ShieldAlert className="size-5 shrink-0 text-warning" aria-hidden="true" />
        <span>
          Vérifiez que votre CV ne contient pas les coordonnées d&apos;autres personnes (par exemple vos références) sans leur accord.
          Une fois en ligne, n&apos;importe qui peut le télécharger. Astuce : « Références disponibles sur demande ».
        </span>
      </p>

      {/* CV actuel */}
      <section aria-labelledby="cv-actuel" className="rounded-xl border bg-card p-5 text-card-foreground sm:p-6">
        <h2 id="cv-actuel" className="mb-4 text-[1.25rem] lg:text-[1.375rem]">
          CV actuel
        </h2>
        {cvUrl ? (
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-secondary text-highlight">
              <FileText className="size-6" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-medium">{downloadName}</p>
              <p className="text-sm text-muted-foreground">
                {uploadedAt ? `Mis en ligne le ${formatDate(uploadedAt)}` : "En ligne"}
                {size ? ` · ${Math.round(size / 1024)} Ko` : ""}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <a
                href={cvUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center gap-2 rounded-full border border-primary px-5 text-sm font-medium text-primary no-underline transition-colors duration-200 hover:bg-secondary"
              >
                Ouvrir le CV actuel
                <ExternalLink className="size-4" aria-hidden="true" />
                <span className="sr-only">(nouvel onglet)</span>
              </a>
              <ConfirmDeleteButton
                itemLabel="le CV"
                title="Supprimer le CV ?"
                description="Le bouton « Voir mon CV » disparaîtra du site et le fichier sera supprimé définitivement. Pour seulement le masquer, utilisez plutôt l'interrupteur « Afficher le CV sur le site »."
                disabled={busy}
                onConfirm={remove}
              />
            </div>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            Aucun CV en ligne : le bouton « Voir mon CV » n&apos;apparaît pas sur le site.
          </p>
        )}

        {/* Activer / désactiver : masque le bouton du site sans supprimer le fichier */}
        {cvUrl && (
          <div className="mt-5 border-t pt-4">
            <Toggle label="Afficher le CV sur le site" checked={cvActif} onChange={toggleVisibility} disabled={busy} />
            <p className="text-sm text-muted-foreground">
              {cvActif
                ? "Le bouton « Voir mon CV » est visible dans la section Contact."
                : "CV désactivé : le bouton est masqué sur le site, mais le fichier est conservé ici."}
            </p>
          </div>
        )}
        <div className="mt-4">
          <FormStatus status={currentStatus} />
        </div>
      </section>

      {/* Remplacement */}
      <section aria-labelledby="cv-remplacer" className="space-y-4 rounded-xl border bg-card p-5 text-card-foreground sm:p-6">
        <h2 id="cv-remplacer" className="text-[1.25rem] lg:text-[1.375rem]">
          {cvUrl ? "Remplacer le CV" : "Mettre un CV en ligne"}
        </h2>
        <div className="flex flex-wrap items-center gap-3">
          <label
            htmlFor={inputId}
            className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border border-primary px-5 text-sm font-medium text-primary transition-colors duration-200 hover:bg-secondary has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring"
          >
            <FileUp className="size-4" aria-hidden="true" />
            Choisir un PDF
            <input
              id={inputId}
              type="file"
              accept="application/pdf,.pdf"
              onChange={handleSelect}
              disabled={busy}
              aria-describedby={`${inputId}-hint${fileError ? ` ${inputId}-error` : ""}`}
              className="sr-only"
            />
          </label>
          <p id={`${inputId}-hint`} className="text-xs text-muted-foreground">
            PDF uniquement · 4 Mo maximum · enregistré sous le nom « {downloadName} »
          </p>
        </div>

        {file && (
          <div className="flex flex-wrap items-center gap-3 rounded-lg border bg-background p-3">
            <FileText className="size-5 text-highlight" aria-hidden="true" />
            <span className="min-w-0 flex-1 truncate text-sm">
              {file.name} · {Math.round(file.size / 1024)} Ko
            </span>
            <Button onClick={send} disabled={busy}>
              {busy ? <LoaderCircle className="animate-spin" aria-hidden="true" /> : <Upload data-icon="inline-start" aria-hidden="true" />}
              {cvUrl ? "Remplacer le CV" : "Mettre en ligne"}
            </Button>
            <Button variant="ghost" onClick={() => setFile(null)} disabled={busy}>
              <X data-icon="inline-start" aria-hidden="true" />
              Annuler
            </Button>
          </div>
        )}
        <FieldError id={`${inputId}-error`} message={fileError} />
        <FormStatus status={status} />
      </section>
    </div>
  );
}
