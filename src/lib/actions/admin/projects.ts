"use server";

import { updateTag } from "next/cache";
import { z } from "zod";
import { TAGS } from "@/lib/data/content";
import { moveRow, nextOrder } from "@/lib/actions/admin/list-helpers";
import { SAVE_FAILED, emptyToNull, type AdminActionResult } from "@/lib/actions/admin/result";
import { runAdminAction } from "@/lib/actions/admin/run";
import { deleteMediaByUrl, uploadImage } from "@/lib/storage";
import { directionSchema, idSchema } from "@/lib/validations/about";
import {
  etapeSchema,
  GALLERY_MAX_IMAGES,
  galleryAltSchema,
  parseOutils,
  projetIdSchema,
  projetSchema,
} from "@/lib/validations/projects";
import { skillsSectionSchema as sectionTextSchema } from "@/lib/validations/skills";

const invalid = (error: z.ZodError): AdminActionResult => ({
  ok: false,
  message: "Certains champs sont incorrects. Vérifiez le formulaire.",
  fieldErrors: z.flattenError(error).fieldErrors,
});

const refreshProjects = () => updateTag(TAGS.projets);

// --- Titre et introduction de la section Projets ---------------------------

export async function updateProjectsSection(input: unknown): Promise<AdminActionResult> {
  return runAdminAction("section Projets", async (supabase) => {
    const parsed = sectionTextSchema.safeParse(input);
    if (!parsed.success) return invalid(parsed.error);
    const v = parsed.data;
    const { error } = await supabase
      .from("sections")
      .update({
        titre_fr: v.titre_fr,
        titre_en: emptyToNull(v.titre_en),
        mot_en_valeur_fr: emptyToNull(v.mot_en_valeur_fr),
        mot_en_valeur_en: emptyToNull(v.mot_en_valeur_en),
        intro_fr: emptyToNull(v.intro_fr),
        intro_en: emptyToNull(v.intro_en),
      })
      .eq("cle", "projets");
    if (error) return SAVE_FAILED;
    updateTag(TAGS.sections);
    return { ok: true, message: "Section Projets mise à jour." };
  });
}

// --- Fiche projet (création / modification) ---------------------------------

export async function saveProject(formData: FormData, id?: string): Promise<AdminActionResult> {
  return runAdminAction("projet", async (supabase) => {
    const projectId = id === undefined ? undefined : projetIdSchema.parse(id);

    // 1. Revalidation côté serveur (les cases à cocher arrivent sous forme de texte « true » / « false »)
    const raw = Object.fromEntries(
      Object.keys(projetSchema.shape).map((key) => {
        const value = formData.get(key);
        return [key, key === "publie" || key === "phare" ? value === "true" : (value ?? "")];
      }),
    );
    const parsed = projetSchema.safeParse(raw);
    if (!parsed.success) return invalid(parsed.error);
    const v = parsed.data;

    // 2. Le slug doit être unique (sinon deux projets auraient la même adresse)
    let duplicate = supabase.from("projets").select("id").eq("slug", v.slug);
    if (projectId) duplicate = duplicate.neq("id", projectId);
    const { data: existing } = await duplicate.limit(1);
    if (existing && existing.length > 0) {
      const message = "Cette adresse est déjà utilisée par un autre projet.";
      return { ok: false, message, fieldErrors: { slug: [message] } };
    }

    // 3. Image de couverture (seulement si une nouvelle image a été choisie)
    const cover = formData.get("cover");
    let newCoverUrl: string | undefined;
    if (cover instanceof File && cover.size > 0) {
      const upload = await uploadImage(supabase, cover, "projets");
      if (!upload.ok) return { ok: false, message: upload.message, fieldErrors: { cover: [upload.message] } };
      newCoverUrl = upload.url;
    }

    const row = {
      slug: v.slug,
      titre_fr: v.titre_fr,
      titre_en: emptyToNull(v.titre_en),
      domaine_fr: v.domaine_fr,
      domaine_en: emptyToNull(v.domaine_en),
      description_courte_fr: v.description_courte_fr,
      description_courte_en: emptyToNull(v.description_courte_en),
      outils: parseOutils(v.outils),
      video_url: emptyToNull(v.video_url),
      demo_url: emptyToNull(v.demo_url),
      image_couverture_alt_fr: v.image_couverture_alt_fr,
      image_couverture_alt_en: emptyToNull(v.image_couverture_alt_en),
      contexte_fr: emptyToNull(v.contexte_fr),
      contexte_en: emptyToNull(v.contexte_en),
      role_fr: emptyToNull(v.role_fr),
      role_en: emptyToNull(v.role_en),
      resultats_fr: emptyToNull(v.resultats_fr),
      resultats_en: emptyToNull(v.resultats_en),
      publie: v.publie,
      phare: v.phare,
      ...(newCoverUrl ? { image_couverture_url: newCoverUrl } : {}),
    };

    // 4. Enregistrement
    if (!projectId) {
      const { data, error } = await supabase
        .from("projets")
        .insert({ ...row, ordre: await nextOrder(supabase, "projets") })
        .select("id")
        .single();
      if (error || !data) {
        console.error("[Admin] Création du projet", error);
        if (newCoverUrl) await deleteMediaByUrl(supabase, newCoverUrl);
        return SAVE_FAILED;
      }
      refreshProjects();
      return { ok: true, message: "Projet créé.", id: data.id as string };
    }

    const { data: current } = await supabase.from("projets").select("image_couverture_url").eq("id", projectId).single();
    const { error } = await supabase.from("projets").update(row).eq("id", projectId);
    if (error) {
      console.error("[Admin] Modification du projet", error);
      if (newCoverUrl) await deleteMediaByUrl(supabase, newCoverUrl);
      return SAVE_FAILED;
    }
    if (newCoverUrl) await deleteMediaByUrl(supabase, current?.image_couverture_url);
    refreshProjects();
    return { ok: true, message: "Projet enregistré.", id: projectId };
  });
}

// Interrupteurs rapides de la liste : « Publié » et « Phare »
export async function toggleProjectFlag(id: string, flag: "publie" | "phare", value: boolean): Promise<AdminActionResult> {
  return runAdminAction("interrupteur projet", async (supabase) => {
    const safeFlag = z.enum(["publie", "phare"]).parse(flag);
    const { error } = await supabase
      .from("projets")
      .update({ [safeFlag]: z.boolean().parse(value) })
      .eq("id", projetIdSchema.parse(id));
    if (error) return SAVE_FAILED;
    refreshProjects();
    const messages = {
      publie: value ? "Projet publié : il est visible sur le site." : "Projet masqué : il n'apparaît plus sur le site.",
      phare: value ? "Projet mis en avant (phare)." : "Projet retiré des projets phares.",
    };
    return { ok: true, message: messages[safeFlag] };
  });
}

export async function moveProject(id: string, direction: "up" | "down"): Promise<AdminActionResult> {
  return runAdminAction("ordre projets", async (supabase) => {
    const moved = await moveRow(supabase, "projets", projetIdSchema.parse(id), directionSchema.parse(direction));
    if (!moved) return SAVE_FAILED;
    refreshProjects();
    return { ok: true, message: "Ordre des projets mis à jour." };
  });
}

// Supprime le projet, ses étapes et ses images (cascade dans la base) + les fichiers du stockage
export async function deleteProject(id: string): Promise<AdminActionResult> {
  return runAdminAction("suppression projet", async (supabase) => {
    const projectId = projetIdSchema.parse(id);
    const [{ data: projet }, { data: images }] = await Promise.all([
      supabase.from("projets").select("image_couverture_url").eq("id", projectId).single(),
      supabase.from("projet_images").select("url").eq("projet_id", projectId),
    ]);
    const { error } = await supabase.from("projets").delete().eq("id", projectId);
    if (error) return SAVE_FAILED;
    await Promise.all([
      deleteMediaByUrl(supabase, projet?.image_couverture_url),
      ...(images ?? []).map((image) => deleteMediaByUrl(supabase, image.url as string)),
    ]);
    refreshProjects();
    return { ok: true, message: "Projet supprimé." };
  });
}

// --- Étapes de la démarche --------------------------------------------------

export async function saveEtape(projetId: string, input: unknown, id?: number): Promise<AdminActionResult> {
  return runAdminAction("étape", async (supabase) => {
    const parsed = etapeSchema.safeParse(input);
    if (!parsed.success) return invalid(parsed.error);
    const safeProjetId = projetIdSchema.parse(projetId);
    const row = {
      titre_fr: parsed.data.titre_fr,
      titre_en: emptyToNull(parsed.data.titre_en),
      description_fr: parsed.data.description_fr,
      description_en: emptyToNull(parsed.data.description_en),
    };
    const { error } =
      id === undefined
        ? await supabase.from("projet_etapes").insert({
            ...row,
            projet_id: safeProjetId,
            ordre: await nextOrder(supabase, "projet_etapes", { column: "projet_id", value: safeProjetId }),
          })
        : await supabase.from("projet_etapes").update(row).eq("id", idSchema.parse(id)).eq("projet_id", safeProjetId);
    if (error) return SAVE_FAILED;
    refreshProjects();
    return { ok: true, message: id === undefined ? "Étape ajoutée." : "Étape modifiée." };
  });
}

export async function deleteEtape(projetId: string, id: number): Promise<AdminActionResult> {
  return runAdminAction("suppression étape", async (supabase) => {
    const { error } = await supabase
      .from("projet_etapes")
      .delete()
      .eq("id", idSchema.parse(id))
      .eq("projet_id", projetIdSchema.parse(projetId));
    if (error) return SAVE_FAILED;
    refreshProjects();
    return { ok: true, message: "Étape supprimée." };
  });
}

export async function moveEtape(projetId: string, id: number, direction: "up" | "down"): Promise<AdminActionResult> {
  return runAdminAction("ordre étapes", async (supabase) => {
    const moved = await moveRow(supabase, "projet_etapes", idSchema.parse(id), directionSchema.parse(direction), {
      column: "projet_id",
      value: projetIdSchema.parse(projetId),
    });
    if (!moved) return SAVE_FAILED;
    refreshProjects();
    return { ok: true, message: "Ordre des étapes mis à jour." };
  });
}

// --- Galerie d'images -------------------------------------------------------

// Ajoute UNE image à la galerie (le navigateur envoie les images une par une : limite de 3 Mo par envoi)
export async function addGalleryImage(projetId: string, formData: FormData): Promise<AdminActionResult> {
  return runAdminAction("ajout image galerie", async (supabase) => {
    const safeProjetId = projetIdSchema.parse(projetId);
    const parsed = galleryAltSchema.safeParse({ alt_fr: formData.get("alt_fr") ?? "", alt_en: formData.get("alt_en") ?? "" });
    if (!parsed.success) return invalid(parsed.error);

    // Limite de 12 images, vérifiée aussi côté serveur
    const { count } = await supabase
      .from("projet_images")
      .select("id", { count: "exact", head: true })
      .eq("projet_id", safeProjetId);
    if ((count ?? 0) >= GALLERY_MAX_IMAGES) {
      return { ok: false, message: `La galerie est complète (${GALLERY_MAX_IMAGES} images maximum).` };
    }

    const file = formData.get("file");
    if (!(file instanceof File)) return { ok: false, message: "Aucun fichier reçu." };
    const upload = await uploadImage(supabase, file, "projets/galerie");
    if (!upload.ok) return { ok: false, message: upload.message };

    const { error } = await supabase.from("projet_images").insert({
      projet_id: safeProjetId,
      url: upload.url,
      alt_fr: parsed.data.alt_fr,
      alt_en: emptyToNull(parsed.data.alt_en),
      ordre: await nextOrder(supabase, "projet_images", { column: "projet_id", value: safeProjetId }),
    });
    if (error) {
      console.error("[Admin] Ajout image galerie", error);
      await deleteMediaByUrl(supabase, upload.url); // pas de fichier orphelin
      return SAVE_FAILED;
    }
    refreshProjects();
    return { ok: true, message: "Image ajoutée." };
  });
}

export async function updateGalleryAlt(projetId: string, id: number, input: unknown): Promise<AdminActionResult> {
  return runAdminAction("texte alternatif galerie", async (supabase) => {
    const parsed = galleryAltSchema.safeParse(input);
    if (!parsed.success) return invalid(parsed.error);
    const { error } = await supabase
      .from("projet_images")
      .update({ alt_fr: parsed.data.alt_fr, alt_en: emptyToNull(parsed.data.alt_en) })
      .eq("id", idSchema.parse(id))
      .eq("projet_id", projetIdSchema.parse(projetId));
    if (error) return SAVE_FAILED;
    refreshProjects();
    return { ok: true, message: "Texte alternatif enregistré." };
  });
}

// Supprime l'image de la galerie ET son fichier du stockage
export async function deleteGalleryImage(projetId: string, id: number): Promise<AdminActionResult> {
  return runAdminAction("suppression image galerie", async (supabase) => {
    const safeId = idSchema.parse(id);
    const safeProjetId = projetIdSchema.parse(projetId);
    const { data: image } = await supabase
      .from("projet_images")
      .select("url")
      .eq("id", safeId)
      .eq("projet_id", safeProjetId)
      .single();
    const { error } = await supabase.from("projet_images").delete().eq("id", safeId).eq("projet_id", safeProjetId);
    if (error) return SAVE_FAILED;
    await deleteMediaByUrl(supabase, image?.url as string | undefined);
    refreshProjects();
    return { ok: true, message: "Image supprimée." };
  });
}

export async function moveGalleryImage(projetId: string, id: number, direction: "up" | "down"): Promise<AdminActionResult> {
  return runAdminAction("ordre galerie", async (supabase) => {
    const moved = await moveRow(supabase, "projet_images", idSchema.parse(id), directionSchema.parse(direction), {
      column: "projet_id",
      value: projetIdSchema.parse(projetId),
    });
    if (!moved) return SAVE_FAILED;
    refreshProjects();
    return { ok: true, message: "Ordre de la galerie mis à jour." };
  });
}
