"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  BookOpen,
  ExternalLink,
  FileSpreadsheet,
  FileText,
  FileUp,
  GraduationCap,
  Image as ImageIcon,
  Link2,
  LoaderCircle,
  Newspaper,
  Pencil,
  PlayCircle,
  Plus,
  Presentation,
  Save,
  Search,
  X,
  type LucideIcon,
} from "lucide-react";
import { useAdminHref } from "@/components/admin/AdminPathProvider";
import { FIELD_CLASS, FieldError, FormStatus, TextField } from "@/components/admin/forms/fields";
import { ConfirmDeleteButton } from "@/components/admin/forms/list-controls";
import { useAdminAction } from "@/components/admin/forms/use-admin-action";
import { Button } from "@/components/ui/button";
import { deleteResource, discardUploadedFile, saveResource } from "@/lib/actions/admin/ressources";
import type { AdminResource } from "@/lib/data/admin";
import { createBrowserSupabase } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import {
  LINK_CATEGORIES,
  LINK_CATEGORY_LABELS,
  RESOURCE_ACCEPT,
  RESOURCE_MAX_BYTES,
  RESOURCE_MIME_TYPES,
  resourceSchema,
  safeFileName,
  type ResourceInput,
  type UploadedFile,
} from "@/lib/validations/ressources";

type Competence = { id: number; nom_fr: string };

// Type d'un fichier d'après son extension (certains navigateurs ne le donnent pas pour Word, Excel…)
const MIME_BY_EXTENSION: Record<string, string> = {
  pdf: "application/pdf",
  doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ppt: "application/vnd.ms-powerpoint",
  pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  xls: "application/vnd.ms-excel",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};
const mimeOf = (file: File) => file.type || MIME_BY_EXTENSION[file.name.split(".").pop()?.toLowerCase() ?? ""] || "";

const formatSize = (bytes: number) => (bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} Mo` : `${Math.max(1, Math.round(bytes / 1024))} Ko`);
const formatDate = (value: string) => new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeZone: "Africa/Dakar" }).format(new Date(value));

function youTubeId(url: string | null) {
  if (!url) return undefined;
  try {
    const parsed = new URL(url);
    if (parsed.hostname === "youtu.be") return parsed.pathname.slice(1) || undefined;
    if (parsed.hostname.endsWith("youtube.com")) return parsed.searchParams.get("v") ?? undefined;
  } catch {
    // adresse invalide
  }
  return undefined;
}

function resourceIcon(resource: AdminResource): LucideIcon {
  if (resource.type === "lien") {
    return { video: PlayCircle, article: Newspaper, tutoriel: BookOpen, formation: GraduationCap, autre: Link2 }[resource.categorie_lien ?? "autre"];
  }
  const kind = RESOURCE_MIME_TYPES[resource.fichier_type ?? ""];
  if (kind === "Excel") return FileSpreadsheet;
  if (kind === "PowerPoint") return Presentation;
  if (kind === "Image") return ImageIcon;
  return FileText;
}

// Libellé du type affiché dans le tableau (« PDF », « Vidéo »…)
function typeLabel(resource: AdminResource): string {
  if (resource.type === "lien") return LINK_CATEGORY_LABELS[resource.categorie_lien ?? "autre"];
  return RESOURCE_MIME_TYPES[resource.fichier_type ?? ""] ?? "Fichier";
}

type SortColumn = "titre" | "type" | "date";
type SortState = { column: SortColumn; direction: "asc" | "desc" };

// En-tête de colonne cliquable : trie le tableau, annoncé aux lecteurs d'écran (aria-sort)
function SortableHeader({
  label,
  column,
  sort,
  onSort,
}: {
  label: string;
  column: SortColumn;
  sort: SortState;
  onSort: (column: SortColumn) => void;
}) {
  const active = sort.column === column;
  const Arrow = !active ? ArrowUpDown : sort.direction === "asc" ? ArrowUp : ArrowDown;
  return (
    <th scope="col" aria-sort={active ? (sort.direction === "asc" ? "ascending" : "descending") : "none"} className="px-1 py-1 font-medium">
      <button
        type="button"
        onClick={() => onSort(column)}
        className={cn(
          "inline-flex min-h-9 cursor-pointer items-center gap-1 rounded-md px-2 uppercase transition-colors duration-200 hover:bg-secondary",
          active && "text-foreground",
        )}
      >
        {label}
        <Arrow className="size-3.5" aria-hidden="true" />
      </button>
    </th>
  );
}

function toInput(resource: AdminResource): ResourceInput {
  return {
    titre: resource.titre,
    description: resource.description ?? "",
    type: resource.type,
    categorie_lien: resource.categorie_lien ?? "",
    url: resource.url ?? "",
    module: resource.module ?? "",
    thematique: resource.thematique ?? "",
    competence_id: resource.competence_id ? String(resource.competence_id) : "",
  };
}

const EMPTY: ResourceInput = {
  titre: "",
  description: "",
  type: "fichier",
  categorie_lien: "",
  url: "",
  module: "",
  thematique: "",
  competence_id: "",
};

// ---------------------------------------------------------------------------
// Formulaire d'ajout / de modification
// ---------------------------------------------------------------------------
function ResourceForm({
  formKey,
  initial,
  existing,
  competences,
  modules,
  thematiques,
  onDone,
  onCancel,
}: {
  formKey: string;
  initial: ResourceInput;
  existing?: AdminResource;
  competences: Competence[];
  modules: string[];
  thematiques: string[];
  onDone: (message: string) => void;
  onCancel: () => void;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | undefined>();
  const [step, setStep] = useState<"idle" | "upload" | "save">("idle");
  const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(null);
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<ResourceInput>({ resolver: zodResolver(resourceSchema), defaultValues: initial });
  const type = useWatch({ control, name: "type" });
  const busy = step !== "idle";

  function handleFile(event: React.ChangeEvent<HTMLInputElement>) {
    const selected = event.target.files?.[0] ?? null;
    event.target.value = "";
    setStatus(null);
    if (!selected) return;
    if (!(mimeOf(selected) in RESOURCE_MIME_TYPES)) {
      setFile(null);
      setFileError("Format refusé : PDF, Word, PowerPoint, Excel ou image (JPG, PNG, WebP).");
      return;
    }
    if (selected.size > RESOURCE_MAX_BYTES) {
      setFile(null);
      setFileError(`Fichier trop lourd (${formatSize(selected.size)}) : 50 Mo maximum.`);
      return;
    }
    setFileError(undefined);
    setFile(selected);
  }

  async function onSubmit(values: ResourceInput) {
    setStatus(null);
    if (values.type === "fichier" && !file && !existing?.fichier_nom) {
      setFileError("Choisissez un fichier.");
      return;
    }

    // 1. Envoi direct du fichier vers le stockage PRIVÉ (protégé par la session admin)
    let uploaded: UploadedFile | undefined;
    if (values.type === "fichier" && file) {
      setStep("upload");
      const path = `${crypto.randomUUID()}/${safeFileName(file.name)}`;
      const { error } = await createBrowserSupabase()
        .storage.from("ressources")
        .upload(path, file, { contentType: mimeOf(file), upsert: false });
      if (error) {
        setStep("idle");
        setFileError("L'envoi du fichier a échoué. Vérifiez votre connexion et réessayez.");
        return;
      }
      uploaded = { chemin: path, nom: file.name.slice(0, 200), taille: file.size, type: mimeOf(file) };
    }

    // 2. Enregistrement de la fiche (le serveur revérifie tout, y compris la présence du fichier)
    setStep("save");
    const result = await saveResource(values, uploaded, existing?.id);
    setStep("idle");
    if (result.ok) {
      onDone(result.message);
      return;
    }
    if (uploaded) await discardUploadedFile(uploaded);
    setStatus({ ok: false, message: result.message });
    for (const [field, messages] of Object.entries(result.fieldErrors ?? {})) {
      if (!messages?.[0]) continue;
      if (field === "fichier") setFileError(messages[0]);
      else setError(field as keyof ResourceInput, { message: messages[0] });
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4 rounded-xl border border-highlight/40 bg-background p-4">
      <fieldset>
        <legend className="mb-2 text-sm font-medium">Type de ressource</legend>
        <Controller
          control={control}
          name="type"
          render={({ field }) => (
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { value: "fichier", label: "Fichier (support de cours, document…)", Icon: FileUp },
                  { value: "lien", label: "Lien externe (YouTube, article…)", Icon: Link2 },
                ] as const
              ).map(({ value, label, Icon }) => (
                <label
                  key={value}
                  className={cn(
                    "inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors duration-200 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring",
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

      <TextField id={`titre-${formKey}`} label="Titre" registration={register("titre")} error={errors.titre?.message} required />

      {type === "fichier" ? (
        <div>
          <p className="mb-2 text-sm font-medium">
            Fichier <span className="text-highlight" aria-hidden="true">*</span>
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border border-primary px-5 text-sm font-medium text-primary transition-colors duration-200 hover:bg-secondary has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring">
              <FileUp className="size-4" aria-hidden="true" />
              {file || existing?.fichier_nom ? "Changer de fichier" : "Choisir un fichier"}
              <input
                type="file"
                accept={RESOURCE_ACCEPT}
                onChange={handleFile}
                disabled={busy}
                aria-describedby={`fichier-${formKey}-hint${fileError ? ` fichier-${formKey}-error` : ""}`}
                className="sr-only"
              />
            </label>
            <span className="min-w-0 truncate text-sm">
              {file ? `${file.name} · ${formatSize(file.size)}` : existing?.fichier_nom ? `Actuel : ${existing.fichier_nom}` : ""}
            </span>
          </div>
          <p id={`fichier-${formKey}-hint`} className="mt-1.5 text-xs text-muted-foreground">
            PDF, Word, PowerPoint, Excel ou image · 50 Mo maximum · rangé dans votre espace privé
          </p>
          <FieldError id={`fichier-${formKey}-error`} message={fileError} />
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-[minmax(0,14rem)_1fr]">
          <div>
            <label htmlFor={`categorie-${formKey}`} className="mb-2 block text-sm font-medium">
              Type de lien <span className="text-highlight" aria-hidden="true">*</span>
            </label>
            <select
              id={`categorie-${formKey}`}
              className={FIELD_CLASS}
              aria-invalid={errors.categorie_lien ? true : undefined}
              aria-describedby={`categorie-${formKey}-error`}
              {...register("categorie_lien")}
            >
              <option value="">Choisir…</option>
              {LINK_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {LINK_CATEGORY_LABELS[category]}
                </option>
              ))}
            </select>
            <FieldError id={`categorie-${formKey}-error`} message={errors.categorie_lien?.message} />
          </div>
          <TextField
            id={`url-${formKey}`}
            label="Adresse du lien"
            type="url"
            placeholder="https://"
            registration={register("url")}
            error={errors.url?.message}
            required
          />
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-3">
        <div>
          <TextField
            id={`module-${formKey}`}
            label="Module"
            registration={register("module")}
            error={errors.module?.message}
            hint="Ex. : Marketing digital"
            list={`modules-${formKey}`}
          />
          <datalist id={`modules-${formKey}`}>
            {modules.map((value) => (
              <option key={value} value={value} />
            ))}
          </datalist>
        </div>
        <div>
          <TextField
            id={`thematique-${formKey}`}
            label="Thématique"
            registration={register("thematique")}
            error={errors.thematique?.message}
            hint="Ex. : Réseaux sociaux"
            list={`thematiques-${formKey}`}
          />
          <datalist id={`thematiques-${formKey}`}>
            {thematiques.map((value) => (
              <option key={value} value={value} />
            ))}
          </datalist>
        </div>
        <div>
          <label htmlFor={`competence-${formKey}`} className="mb-2 block text-sm font-medium">
            Compétence
          </label>
          <select id={`competence-${formKey}`} className={FIELD_CLASS} {...register("competence_id")}>
            <option value="">Aucune</option>
            {competences.map((competence) => (
              <option key={competence.id} value={String(competence.id)}>
                {competence.nom_fr}
              </option>
            ))}
          </select>
          <p className="mt-1.5 text-xs text-muted-foreground">Liste de votre module Compétences</p>
        </div>
      </div>

      <TextField
        id={`description-${formKey}`}
        label="Description (facultative)"
        registration={register("description")}
        error={errors.description?.message}
        multiline
        rows={2}
      />

      <FormStatus status={status} />
      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={busy}>
          {busy ? <LoaderCircle className="animate-spin" aria-hidden="true" /> : <Save data-icon="inline-start" aria-hidden="true" />}
          {step === "upload" ? "Envoi du fichier…" : step === "save" ? "Enregistrement…" : existing ? "Enregistrer" : "Ajouter"}
        </Button>
        <Button type="button" variant="ghost" onClick={onCancel} disabled={busy}>
          <X data-icon="inline-start" aria-hidden="true" />
          Annuler
        </Button>
      </div>
    </form>
  );
}

// ---------------------------------------------------------------------------
// Liste, recherche et filtres
// ---------------------------------------------------------------------------
export function ResourcesManager({ ressources, competences }: { ressources: AdminResource[]; competences: Competence[] }) {
  const [editing, setEditing] = useState<number | "new" | null>(null);
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState({ module: "", thematique: "", competence: "", type: "" });
  const { status, setStatus, pending, run } = useAdminAction();
  const router = useRouter();
  const adminHref = useAdminHref();

  const competenceName = useMemo(() => new Map(competences.map((c) => [c.id, c.nom_fr])), [competences]);
  const unique = (values: (string | null)[]) =>
    [...new Set(values.filter((value): value is string => Boolean(value)))].sort((a, b) => a.localeCompare(b, "fr"));
  const modules = useMemo(() => unique(ressources.map((r) => r.module)), [ressources]);
  const thematiques = useMemo(() => unique(ressources.map((r) => r.thematique)), [ressources]);

  const normalize = (text: string) => text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const shown = ressources.filter((r) => {
    if (filters.module && r.module !== filters.module) return false;
    if (filters.thematique && r.thematique !== filters.thematique) return false;
    if (filters.competence && String(r.competence_id ?? "") !== filters.competence) return false;
    if (filters.type && (r.type === "lien" ? r.categorie_lien : "fichier") !== filters.type) return false;
    if (query.trim()) {
      const haystack = normalize([r.titre, r.description, r.module, r.thematique, r.fichier_nom].filter(Boolean).join(" "));
      if (!haystack.includes(normalize(query.trim()))) return false;
    }
    return true;
  });

  const open = (key: typeof editing) => {
    setStatus(null);
    setEditing(key);
  };
  const done = (message: string) => {
    setEditing(null);
    setStatus({ ok: true, message });
    router.refresh();
  };
  const filtersActive = query || Object.values(filters).some(Boolean);

  // Tri du tableau : un clic sur l'en-tête trie, un second clic inverse l'ordre (par défaut : les plus récentes d'abord)
  const [sort, setSort] = useState<SortState>({ column: "date", direction: "desc" });
  const toggleSort = (column: SortColumn) =>
    setSort((current) =>
      current.column === column
        ? { column, direction: current.direction === "asc" ? "desc" : "asc" }
        : { column, direction: column === "date" ? "desc" : "asc" },
    );
  const sorted = [...shown].sort((a, b) => {
    const factor = sort.direction === "asc" ? 1 : -1;
    if (sort.column === "date") return factor * a.cree_le.localeCompare(b.cree_le);
    const left = sort.column === "titre" ? a.titre : typeLabel(a);
    const right = sort.column === "titre" ? b.titre : typeLabel(b);
    return factor * left.localeCompare(right, "fr", { sensitivity: "base" });
  });
  const editingResource = typeof editing === "number" ? ressources.find((resource) => resource.id === editing) : undefined;

  // Boutons Ouvrir / Modifier / Supprimer d'une ressource (tableau et cartes)
  const renderActions = (resource: AdminResource) => (
    <div className="flex items-center justify-end">
      <a
        href={adminHref(`/ressources/${resource.id}/ouvrir`)}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex h-11 items-center gap-1.5 rounded-full border border-primary px-3.5 text-sm font-medium text-primary no-underline transition-colors duration-200 hover:bg-secondary"
      >
        Ouvrir
        <ExternalLink className="size-4" aria-hidden="true" />
        <span className="sr-only">« {resource.titre} » (nouvel onglet)</span>
      </a>
      <Button variant="ghost" size="icon" aria-label={`Modifier « ${resource.titre} »`} onClick={() => open(resource.id)}>
        <Pencil aria-hidden="true" />
      </Button>
      <ConfirmDeleteButton
        itemLabel={resource.titre}
        description={
          resource.type === "fichier"
            ? "La fiche et son fichier seront supprimés définitivement de votre espace privé."
            : "La fiche sera supprimée définitivement (le site externe n'est pas concerné)."
        }
        disabled={pending}
        onConfirm={() => run(() => deleteResource(resource.id))}
      />
    </div>
  );

  const formProps = { competences, modules, thematiques, onDone: done, onCancel: () => setEditing(null) };

  return (
    <div className="space-y-6">
      {/* Ajout */}
      <section aria-labelledby="titre-ajout" className="rounded-xl border bg-card p-5 text-card-foreground sm:p-6">
        <h2 id="titre-ajout" className="mb-4 text-[1.25rem] lg:text-[1.375rem]">
          Ajouter une ressource
        </h2>
        {editing === "new" ? (
          <ResourceForm formKey="new" initial={EMPTY} {...formProps} />
        ) : (
          <Button onClick={() => open("new")}>
            <Plus data-icon="inline-start" aria-hidden="true" />
            Nouvelle ressource
          </Button>
        )}
      </section>

      {/* Recherche, filtres et liste */}
      <section aria-labelledby="titre-liste" className="rounded-xl border bg-card p-5 text-card-foreground sm:p-6">
        <h2 id="titre-liste" className="mb-4 text-[1.25rem] lg:text-[1.375rem]">
          Mes ressources <span className="text-base text-muted-foreground">({ressources.length})</span>
        </h2>

        <div className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative sm:col-span-2 lg:col-span-4">
            <label htmlFor="recherche-ressources" className="sr-only">
              Rechercher
            </label>
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <input
              id="recherche-ressources"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Rechercher…"
              className={cn(FIELD_CLASS, "pl-9")}
            />
          </div>
          {(
            [
              { key: "module", label: "Tous les modules", options: modules.map((m) => [m, m]) },
              { key: "thematique", label: "Toutes les thématiques", options: thematiques.map((t) => [t, t]) },
              { key: "competence", label: "Toutes les compétences", options: competences.map((c) => [String(c.id), c.nom_fr]) },
              {
                key: "type",
                label: "Tous les types",
                options: [["fichier", "Fichiers"], ...LINK_CATEGORIES.map((c) => [c, LINK_CATEGORY_LABELS[c]])],
              },
            ] as const
          ).map(({ key, label, options }) => (
            <div key={key}>
              <label htmlFor={`filtre-${key}`} className="sr-only">
                {label}
              </label>
              <select
                id={`filtre-${key}`}
                value={filters[key]}
                onChange={(event) => setFilters((current) => ({ ...current, [key]: event.target.value }))}
                className={FIELD_CLASS}
              >
                <option value="">{label}</option>
                {options.map(([value, text]) => (
                  <option key={value} value={value}>
                    {text}
                  </option>
                ))}
              </select>
            </div>
          ))}
        </div>

        {filtersActive && (
          <p className="mb-4 flex flex-wrap items-center gap-3 text-sm text-muted-foreground" aria-live="polite">
            {shown.length} résultat{shown.length > 1 ? "s" : ""}
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setFilters({ module: "", thematique: "", competence: "", type: "" });
              }}
              className="inline-flex min-h-11 cursor-pointer items-center gap-1 font-medium text-highlight hover:underline"
            >
              <X className="size-4" aria-hidden="true" />
              Effacer les filtres
            </button>
          </p>
        )}

        {/* Ressource en cours de modification : formulaire au-dessus du tableau */}
        {editingResource && (
          <div className="mb-5">
            <p className="mb-2 text-sm font-medium">Modifier « {editingResource.titre} »</p>
            <ResourceForm formKey={String(editingResource.id)} initial={toInput(editingResource)} existing={editingResource} {...formProps} />
          </div>
        )}

        {ressources.length === 0 ? (
          <p className="text-sm text-muted-foreground">Aucune ressource pour l&apos;instant. Commencez par « Nouvelle ressource ».</p>
        ) : shown.length === 0 ? (
          <p className="text-sm text-muted-foreground">Aucune ressource ne correspond à votre recherche.</p>
        ) : (
          <>
            {/* Ordinateur : tableau triable */}
            <div className="hidden overflow-x-auto rounded-xl border lg:block">
              <table className="w-full text-left text-sm">
                <caption className="sr-only">
                  Mes ressources : {sorted.length} résultat{sorted.length > 1 ? "s" : ""}. Cliquez sur un en-tête Titre, Type ou Date pour trier.
                </caption>
                <thead className="bg-secondary/60 text-xs tracking-[0.04em] text-secondary-foreground uppercase">
                  <tr>
                    <SortableHeader label="Titre" column="titre" sort={sort} onSort={toggleSort} />
                    <SortableHeader label="Type" column="type" sort={sort} onSort={toggleSort} />
                    <th scope="col" className="px-3 py-2.5 font-medium">Module</th>
                    <th scope="col" className="px-3 py-2.5 font-medium">Thématique</th>
                    <th scope="col" className="px-3 py-2.5 font-medium">Compétence</th>
                    <SortableHeader label="Ajoutée le" column="date" sort={sort} onSort={toggleSort} />
                    <th scope="col" className="px-3 py-2.5 text-right font-medium">
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {sorted.map((resource) => {
                    const Icon = resourceIcon(resource);
                    return (
                      <tr key={resource.id} className={cn("align-top transition-colors duration-200 hover:bg-secondary/30", editing === resource.id && "bg-secondary/40")}>
                        <td className="max-w-[18rem] px-3 py-3">
                          <p className="font-medium text-foreground">{resource.titre}</p>
                          {resource.description && <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">{resource.description}</p>}
                        </td>
                        <td className="px-3 py-3 whitespace-nowrap">
                          <span className="inline-flex items-center gap-2">
                            <Icon className="size-4 text-highlight" aria-hidden="true" />
                            {typeLabel(resource)}
                          </span>
                        </td>
                        <td className="px-3 py-3 text-muted-foreground">{resource.module ?? "—"}</td>
                        <td className="px-3 py-3 text-muted-foreground">{resource.thematique ?? "—"}</td>
                        <td className="px-3 py-3 text-muted-foreground">
                          {resource.competence_id ? (competenceName.get(resource.competence_id) ?? "—") : "—"}
                        </td>
                        <td className="px-3 py-3 whitespace-nowrap text-muted-foreground">
                          {formatDate(resource.cree_le)}
                          {resource.fichier_taille ? <span className="block text-xs">{formatSize(resource.fichier_taille)}</span> : null}
                        </td>
                        <td className="px-3 py-2">
                          {renderActions(resource)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Téléphone et tablette : cartes compactes */}
            <ul className="space-y-3 lg:hidden">
              {sorted.map((resource) => {
                const Icon = resourceIcon(resource);
                const video = resource.categorie_lien === "video" ? youTubeId(resource.url) : undefined;
                const tags = [resource.module, resource.thematique, resource.competence_id ? competenceName.get(resource.competence_id) : null].filter(
                  Boolean,
                ) as string[];
                return (
                  <li key={resource.id} className="rounded-xl border bg-background p-3 sm:p-4">
                    <div className="flex items-start gap-3">
                      {video ? (
                        // eslint-disable-next-line @next/next/no-img-element -- miniature YouTube, espace Admin uniquement
                        <img
                          src={`https://i.ytimg.com/vi/${encodeURIComponent(video)}/mqdefault.jpg`}
                          alt=""
                          loading="lazy"
                          className="aspect-video w-24 shrink-0 rounded-lg object-cover"
                        />
                      ) : (
                        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-highlight">
                          <Icon className="size-5" aria-hidden="true" />
                        </span>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="font-medium">{resource.titre}</p>
                        <p className="text-xs text-muted-foreground">
                          {typeLabel(resource)}
                          {resource.fichier_taille ? ` · ${formatSize(resource.fichier_taille)}` : ""} · {formatDate(resource.cree_le)}
                        </p>
                        {tags.length > 0 && (
                          <ul className="mt-2 flex flex-wrap gap-1.5" aria-label="Classement">
                            {tags.map((tag) => (
                              <li key={tag} className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium text-secondary-foreground">
                                {tag}
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </div>
                    <div className="mt-2 flex justify-end">
                      {renderActions(resource)}
                    </div>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </section>

      {status && (
        <div className="fixed right-4 bottom-4 left-4 z-40 sm:left-auto sm:w-96">
          <FormStatus status={status} />
        </div>
      )}
    </div>
  );
}
