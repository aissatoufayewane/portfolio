import { z } from "zod";

// Ressources de cours (espace privé). Mêmes limites que la table « ressources » et le bucket « ressources ».
export const RESOURCE_MAX_BYTES = 50 * 1024 * 1024; // 50 Mo (maximum de l'offre gratuite de Supabase)

// Types de fichiers acceptés (identiques à la liste du bucket)
export const RESOURCE_MIME_TYPES: Record<string, string> = {
  "application/pdf": "PDF",
  "application/msword": "Word",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "Word",
  "application/vnd.ms-powerpoint": "PowerPoint",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation": "PowerPoint",
  "application/vnd.ms-excel": "Excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": "Excel",
  "image/jpeg": "Image",
  "image/png": "Image",
  "image/webp": "Image",
};
export const RESOURCE_ACCEPT = ".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.jpg,.jpeg,.png,.webp";

export const LINK_CATEGORIES = ["video", "article", "tutoriel", "formation", "autre"] as const;
export type LinkCategory = (typeof LINK_CATEGORIES)[number];
export const LINK_CATEGORY_LABELS: Record<LinkCategory, string> = {
  video: "Vidéo",
  article: "Article",
  tutoriel: "Tutoriel",
  formation: "Plateforme de formation",
  autre: "Autre",
};

const optional = (max: number) => z.string().trim().max(max, `${max} caractères maximum.`);

// Champs saisis dans le formulaire (le fichier lui-même est envoyé à part, directement vers le stockage privé)
export const resourceSchema = z
  .object({
    titre: z.string().trim().min(2, "Le titre doit contenir au moins 2 caractères.").max(150, "150 caractères maximum."),
    description: optional(1000),
    type: z.enum(["fichier", "lien"]),
    categorie_lien: z.union([z.enum(LINK_CATEGORIES), z.literal("")]),
    url: optional(2000),
    module: optional(80),
    thematique: optional(80),
    competence_id: z.string().regex(/^\d*$/, "Compétence invalide."),
  })
  .superRefine((value, ctx) => {
    if (value.type !== "lien") return;
    if (!/^https?:\/\/[^\s]+\.[^\s]+/i.test(value.url)) {
      ctx.addIssue({ code: "custom", path: ["url"], message: "Indiquez une adresse complète, commençant par https://" });
    }
    if (!value.categorie_lien) {
      ctx.addIssue({ code: "custom", path: ["categorie_lien"], message: "Choisissez le type de lien." });
    }
  });
export type ResourceInput = z.infer<typeof resourceSchema>;

// Informations du fichier déjà envoyé dans le bucket privé « ressources » : <identifiant>/<nom-du-fichier>
export const uploadedFileSchema = z.object({
  chemin: z.string().regex(/^[0-9a-f-]{36}\/[A-Za-z0-9._-]{1,200}$/, "Fichier invalide."),
  nom: z.string().trim().min(1).max(200),
  taille: z.number().int().min(1).max(RESOURCE_MAX_BYTES),
  type: z.string().refine((mime) => mime in RESOURCE_MIME_TYPES, "Type de fichier refusé."),
});
export type UploadedFile = z.infer<typeof uploadedFileSchema>;

// Nom de fichier sûr pour le stockage (sans accents, espaces ni caractères spéciaux)
export function safeFileName(name: string) {
  const dot = name.lastIndexOf(".");
  const base = (dot > 0 ? name.slice(0, dot) : name)
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^A-Za-z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 150);
  const extension = dot > 0 ? name.slice(dot + 1).toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 10) : "";
  return `${base || "fichier"}${extension ? `.${extension}` : ""}`;
}
