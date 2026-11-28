"use server";

import { updateTag } from "next/cache";
import { z } from "zod";
import { TAGS } from "@/lib/data/content";
import { SAVE_FAILED, emptyToNull, type AdminActionResult } from "@/lib/actions/admin/result";
import { runAdminAction } from "@/lib/actions/admin/run";
import { deleteMediaByUrl, uploadImage } from "@/lib/storage";
import { seoSchema } from "@/lib/validations/seo";

// Enregistre le module SEO : titre et description (FR / EN) + image de partage facultative
export async function updateSeo(formData: FormData): Promise<AdminActionResult> {
  return runAdminAction("SEO", async (supabase) => {
    // 1. Revalidation des textes côté serveur (même schéma que le formulaire)
    const parsed = seoSchema.safeParse(
      Object.fromEntries(Object.keys(seoSchema.shape).map((key) => [key, formData.get(key) ?? ""])),
    );
    if (!parsed.success) {
      return {
        ok: false,
        message: "Certains champs sont incorrects. Vérifiez le formulaire.",
        fieldErrors: z.flattenError(parsed.error).fieldErrors,
      };
    }
    const values = parsed.data;

    // 2. Image de partage : nouvelle image, retrait, ou inchangée
    const image = formData.get("image");
    const removeImage = formData.get("retirer_image") === "1";
    let newImageUrl: string | undefined;
    if (image instanceof File && image.size > 0) {
      const upload = await uploadImage(supabase, image, "seo");
      if (!upload.ok) return { ok: false, message: upload.message, fieldErrors: { image: [upload.message] } };
      newImageUrl = upload.url;
    }

    const { data: current } = await supabase.from("seo").select("image_partage_url").eq("id", 1).single();

    const { error } = await supabase
      .from("seo")
      .update({
        titre_fr: values.titre_fr,
        titre_en: emptyToNull(values.titre_en),
        description_fr: values.description_fr,
        description_en: emptyToNull(values.description_en),
        ...(newImageUrl ? { image_partage_url: newImageUrl } : removeImage ? { image_partage_url: null } : {}),
      })
      .eq("id", 1);

    if (error) {
      console.error("[Admin] SEO", error);
      if (newImageUrl) await deleteMediaByUrl(supabase, newImageUrl); // pas de fichier orphelin
      return SAVE_FAILED;
    }

    // L'ancienne image est supprimée du stockage quand elle est remplacée ou retirée
    if (newImageUrl || removeImage) await deleteMediaByUrl(supabase, current?.image_partage_url);

    updateTag(TAGS.seo);
    return { ok: true, message: "Référencement mis à jour." };
  });
}
