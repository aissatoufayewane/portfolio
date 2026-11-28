"use server";

import { updateTag } from "next/cache";
import { z } from "zod";
import { TAGS } from "@/lib/data/content";
import { SAVE_FAILED, type AdminActionResult } from "@/lib/actions/admin/result";
import { runAdminAction } from "@/lib/actions/admin/run";
import { apparenceSchema } from "@/lib/validations/appearance";

// Enregistre l'apparence du site (couleur, polices, thème par défaut)
export async function updateApparence(input: unknown): Promise<AdminActionResult> {
  return runAdminAction("apparence", async (supabase) => {
    const parsed = apparenceSchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false,
        message: "Ce choix n'est pas autorisé par les règles de design.",
        fieldErrors: z.flattenError(parsed.error).fieldErrors,
      };
    }
    const { error } = await supabase.from("apparence").update(parsed.data).eq("id", 1);
    if (error) {
      console.error("[Admin] Apparence", error);
      return SAVE_FAILED;
    }
    updateTag(TAGS.apparence);
    return { ok: true, message: "Apparence mise à jour : rechargez le site pour voir le changement." };
  });
}
