"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CircleCheck, CircleX, ImagePlus, LoaderCircle, Pencil, Save, Upload, X } from "lucide-react";
import { FIELD_CLASS, FieldError, FormStatus, TextField } from "@/components/admin/forms/fields";
import { ConfirmDeleteButton, ReorderButtons } from "@/components/admin/forms/list-controls";
import { useAdminAction } from "@/components/admin/forms/use-admin-action";
import { Button } from "@/components/ui/button";
import { addGalleryImage, deleteGalleryImage, moveGalleryImage, updateGalleryAlt } from "@/lib/actions/admin/projects";
import type { AdminImage } from "@/lib/data/admin";
import { GALLERY_MAX_IMAGES, galleryAltSchema, type GalleryAltInput } from "@/lib/validations/projects";
import { IMAGE_ACCEPTED_TYPES, IMAGE_MAX_BYTES } from "@/lib/validations/profil";
import { cn } from "@/lib/utils";

type PendingImage = {
  key: string;
  file: File;
  preview: string;
  alt_fr: string;
  alt_en: string;
  state: "waiting" | "sending" | "done" | "error";
  error?: string;
};

// Vérification rapide dans le navigateur (la vraie vérification est refaite par le serveur)
function checkFile(file: File): string | undefined {
  if (!(IMAGE_ACCEPTED_TYPES as readonly string[]).includes(file.type)) return "Format refusé : JPG, PNG ou WebP uniquement.";
  if (file.size > IMAGE_MAX_BYTES) return `Image trop lourde (${(file.size / 1024 / 1024).toFixed(1)} Mo) : 2 Mo maximum.`;
  return undefined;
}

// Modification du texte alternatif d'une image enregistrée
function AltForm({
  image,
  pending,
  onSubmit,
  onCancel,
}: {
  image: AdminImage;
  pending: boolean;
  onSubmit: (values: GalleryAltInput) => void;
  onCancel: () => void;
}) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<GalleryAltInput>({
    resolver: zodResolver(galleryAltSchema),
    defaultValues: { alt_fr: image.alt_fr, alt_en: image.alt_en ?? "" },
  });
  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-3">
      <TextField id={`alt-fr-${image.id}`} label="Texte alternatif (français)" registration={register("alt_fr")} error={errors.alt_fr?.message} required lang="fr" />
      <TextField id={`alt-en-${image.id}`} label="English (facultatif)" registration={register("alt_en")} error={errors.alt_en?.message} lang="en" />
      <div className="flex flex-wrap gap-2">
        <Button type="submit" disabled={pending}>
          <Save data-icon="inline-start" aria-hidden="true" />
          Enregistrer
        </Button>
        <Button type="button" variant="ghost" onClick={onCancel}>
          <X data-icon="inline-start" aria-hidden="true" />
          Annuler
        </Button>
      </div>
    </form>
  );
}

// Galerie d'un projet : envoi de plusieurs images (une par une), ordre, textes alternatifs, suppression
export function GalleryManager({ projectId, projectTitle, images }: { projectId: string; projectTitle: string; images: AdminImage[] }) {
  const router = useRouter();
  const inputId = useId();
  const [pendingImages, setPendingImages] = useState<PendingImage[]>([]);
  const [sending, setSending] = useState(false);
  const [progress, setProgress] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const { status, setStatus, pending, run } = useAdminAction();

  // Libère les adresses d'aperçu quand on quitte la page
  const previewsRef = useRef<string[]>([]);
  useEffect(() => () => previewsRef.current.forEach((url) => URL.revokeObjectURL(url)), []);

  const remaining = GALLERY_MAX_IMAGES - images.length - pendingImages.filter((p) => p.state !== "error").length;

  function handleSelect(event: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    let slots = remaining;
    const startNumber = images.length + pendingImages.length + 1;
    const added = files.map((file, index): PendingImage => {
      const preview = URL.createObjectURL(file);
      previewsRef.current.push(preview);
      let error = checkFile(file);
      if (!error && slots <= 0) error = `Galerie complète (${GALLERY_MAX_IMAGES} images maximum).`;
      if (!error) slots -= 1;
      return {
        key: `${Date.now()}-${index}-${file.name}`,
        file,
        preview,
        alt_fr: `${projectTitle} – image ${startNumber + index}`,
        alt_en: "",
        state: error ? "error" : "waiting",
        error,
      };
    });
    setStatus(null);
    setPendingImages((current) => [...current, ...added]);
  }

  function updatePending(key: string, patch: Partial<PendingImage>) {
    setPendingImages((current) => current.map((item) => (item.key === key ? { ...item, ...patch } : item)));
  }

  function removePending(key: string) {
    setPendingImages((current) => {
      const item = current.find((p) => p.key === key);
      if (item) URL.revokeObjectURL(item.preview);
      return current.filter((p) => p.key !== key);
    });
  }

  // Envoie les images UNE PAR UNE : une image refusée n'empêche pas l'envoi des suivantes
  async function sendAll() {
    const queue = pendingImages.filter((p) => p.state === "waiting");
    if (queue.length === 0) return;
    setSending(true);
    setStatus(null);
    let sent = 0;
    for (const [index, item] of queue.entries()) {
      setProgress(`Envoi ${index + 1} / ${queue.length}…`);
      if (!item.alt_fr.trim()) {
        updatePending(item.key, { state: "error", error: "Le texte alternatif (français) est obligatoire." });
        continue;
      }
      updatePending(item.key, { state: "sending", error: undefined });
      const formData = new FormData();
      formData.append("file", item.file);
      formData.append("alt_fr", item.alt_fr);
      formData.append("alt_en", item.alt_en);
      const result = await addGalleryImage(projectId, formData);
      if (result.ok) {
        sent += 1;
        updatePending(item.key, { state: "done" });
      } else {
        updatePending(item.key, { state: "error", error: result.message });
      }
    }
    setProgress(null);
    setSending(false);
    setStatus({
      ok: sent === queue.length,
      message:
        sent === queue.length
          ? `${sent} image${sent > 1 ? "s" : ""} ajoutée${sent > 1 ? "s" : ""}.`
          : `${sent} image${sent > 1 ? "s" : ""} sur ${queue.length} ajoutée${sent > 1 ? "s" : ""}. Vérifiez les images en erreur ci-dessous.`,
    });
    // Les images envoyées quittent la liste d'attente ; les images en erreur restent affichées
    setPendingImages((current) => {
      current.filter((p) => p.state === "done").forEach((p) => URL.revokeObjectURL(p.preview));
      return current.filter((p) => p.state !== "done");
    });
    router.refresh();
  }

  const waitingCount = pendingImages.filter((p) => p.state === "waiting").length;

  return (
    <div className="space-y-6">
      {/* Images enregistrées */}
      {images.length === 0 ? (
        <p className="rounded-xl border border-dashed p-5 text-sm text-muted-foreground">Aucune image dans la galerie pour l&apos;instant.</p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {images.map((image, index) => (
            <li key={image.id} className="overflow-hidden rounded-xl border bg-background">
              <div className="aspect-[4/3] bg-secondary">
                {/* eslint-disable-next-line @next/next/no-img-element -- miniature de l'Admin */}
                <img src={image.url} alt={image.alt_fr} className="h-full w-full object-cover" />
              </div>
              <div className="space-y-2 p-3">
                {editingId === image.id ? (
                  <AltForm
                    image={image}
                    pending={pending}
                    onCancel={() => setEditingId(null)}
                    onSubmit={(values) => run(() => updateGalleryAlt(projectId, image.id, values), () => setEditingId(null))}
                  />
                ) : (
                  <>
                    <p className="line-clamp-2 text-sm">
                      <span className="text-muted-foreground">Image {index + 1} · </span>
                      {image.alt_fr}
                    </p>
                    <div className="flex items-center justify-between">
                      <ReorderButtons
                        orientation="horizontal"
                        itemLabel={`image ${index + 1}`}
                        isFirst={index === 0}
                        isLast={index === images.length - 1}
                        disabled={pending}
                        onMove={(direction) => run(() => moveGalleryImage(projectId, image.id, direction))}
                      />
                      <div className="flex">
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Modifier le texte alternatif de l'image ${index + 1}`}
                          onClick={() => {
                            setStatus(null);
                            setEditingId(image.id);
                          }}
                        >
                          <Pencil aria-hidden="true" />
                        </Button>
                        <ConfirmDeleteButton
                          itemLabel={`image ${index + 1}`}
                          title={`Supprimer l'image ${index + 1} ?`}
                          description="L'image sera retirée de la galerie et son fichier supprimé définitivement."
                          disabled={pending}
                          onConfirm={() => run(() => deleteGalleryImage(projectId, image.id))}
                        />
                      </div>
                    </div>
                  </>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      {/* Images en attente d'envoi */}
      {pendingImages.length > 0 && (
        <div className="space-y-3 rounded-xl border border-highlight/40 p-4">
          <p className="text-sm font-medium">Images à envoyer</p>
          <ul className="space-y-3">
            {pendingImages.map((item) => (
              <li key={item.key} className="flex flex-col gap-3 rounded-lg border bg-background p-3 sm:flex-row">
                {/* eslint-disable-next-line @next/next/no-img-element -- aperçu local (blob:) */}
                <img src={item.preview} alt="" className="aspect-[4/3] w-full shrink-0 rounded-md bg-secondary object-cover sm:w-32" />
                <div className="min-w-0 flex-1 space-y-2">
                  <p className="truncate text-xs text-muted-foreground">
                    {item.file.name} · {Math.round(item.file.size / 1024)} Ko
                  </p>
                  {item.state !== "error" || item.alt_fr ? (
                    <div className="grid gap-2 md:grid-cols-2">
                      <div>
                        <label htmlFor={`${item.key}-fr`} className="mb-1 block text-xs font-medium">
                          Texte alternatif (français) <span className="text-highlight" aria-hidden="true">*</span>
                        </label>
                        <input
                          id={`${item.key}-fr`}
                          lang="fr"
                          value={item.alt_fr}
                          maxLength={150}
                          disabled={item.state === "sending"}
                          onChange={(e) => updatePending(item.key, { alt_fr: e.target.value })}
                          className={FIELD_CLASS}
                        />
                      </div>
                      <div>
                        <label htmlFor={`${item.key}-en`} className="mb-1 block text-xs font-medium">
                          English (facultatif)
                        </label>
                        <input
                          id={`${item.key}-en`}
                          lang="en"
                          value={item.alt_en}
                          maxLength={150}
                          disabled={item.state === "sending"}
                          onChange={(e) => updatePending(item.key, { alt_en: e.target.value })}
                          className={FIELD_CLASS}
                        />
                      </div>
                    </div>
                  ) : null}
                  {item.state === "sending" && (
                    <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                      <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
                      Envoi en cours…
                    </p>
                  )}
                  {item.state === "done" && (
                    <p className="flex items-center gap-1.5 text-sm text-success">
                      <CircleCheck className="size-4" aria-hidden="true" />
                      Envoyée
                    </p>
                  )}
                  <FieldError id={`${item.key}-error`} message={item.state === "error" ? item.error : undefined} />
                </div>
                {item.state !== "sending" && (
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Retirer ${item.file.name} de la liste d'envoi`}
                    onClick={() => removePending(item.key)}
                    className="self-start"
                  >
                    <CircleX aria-hidden="true" />
                  </Button>
                )}
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap items-center gap-3">
            <Button onClick={sendAll} disabled={sending || waitingCount === 0}>
              {sending ? <LoaderCircle className="animate-spin" aria-hidden="true" /> : <Upload data-icon="inline-start" aria-hidden="true" />}
              {waitingCount > 0 ? `Envoyer ${waitingCount} image${waitingCount > 1 ? "s" : ""}` : "Aucune image à envoyer"}
            </Button>
            {progress && (
              <span role="status" className="text-sm text-muted-foreground">
                {progress}
              </span>
            )}
          </div>
        </div>
      )}

      {/* Choix des images */}
      <div className="flex flex-wrap items-center gap-3">
        <label
          htmlFor={inputId}
          className={cn(
            "inline-flex h-11 items-center gap-2 rounded-full border border-primary px-5 text-sm font-medium text-primary transition-colors duration-200 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring",
            remaining > 0 && !sending ? "cursor-pointer hover:bg-secondary" : "cursor-not-allowed opacity-50",
          )}
        >
          <ImagePlus className="size-4" aria-hidden="true" />
          Ajouter des images
          <input
            id={inputId}
            type="file"
            multiple
            accept={IMAGE_ACCEPTED_TYPES.join(",")}
            disabled={remaining <= 0 || sending}
            onChange={handleSelect}
            aria-describedby={`${inputId}-hint`}
            className="sr-only"
          />
        </label>
        <p id={`${inputId}-hint`} className="text-xs text-muted-foreground">
          JPG, PNG ou WebP · 2 Mo maximum par image · {images.length} / {GALLERY_MAX_IMAGES} images
        </p>
      </div>

      {status && (
        <div className="fixed right-4 bottom-4 left-4 z-40 sm:left-auto sm:w-96">
          <FormStatus status={status} />
        </div>
      )}
    </div>
  );
}
