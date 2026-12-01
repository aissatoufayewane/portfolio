"use server";

import { updateTag } from "next/cache";
import { z } from "zod";
import { TAGS } from "@/lib/data/content";
import { SAVE_FAILED, emptyToNull, type AdminActionResult } from "@/lib/actions/admin/result";
import { runAdminAction } from "@/lib/actions/admin/run";
import { maintenanceSchema } from "@/lib/validations/maintenance";

// Enregistre le module Maintenance : activation, titre et message (FR / EN), date de retour facultative
export async function updateMaintenance(input: unknown): Promise<AdminActionResult> {
  return runAdminAction("maintenance", async (supabase) => {
    // Revalidation côté serveur (même schéma que le formulaire)
    const parsed = maintenanceSchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false,
        message: "Certains champs sont incorrects. Vérifiez le formulaire.",
        fieldErrors: z.flattenError(parsed.error).fieldErrors,
      };
    }
    const values = parsed.data;

    const { error } = await supabase
      .from("maintenance")
      .update({
        active: values.active,
        titre_fr: values.titre_fr,
        titre_en: emptyToNull(values.titre_en),
        message_fr: values.message_fr,
        message_en: emptyToNull(values.message_en),
        retour_prevu: values.retour_prevu || null,
      })
      .eq("id", 1);

    if (error) {
      console.error("[Admin] Maintenance", error);
      return SAVE_FAILED;
    }

    // Le site public lit ce réglage en cache : on le rafraîchit tout de suite
    updateTag(TAGS.maintenance);
    return {
      ok: true,
      message: values.active
        ? "Mode maintenance ACTIVÉ : les visiteurs voient maintenant la page de maintenance. L'Admin reste accessible."
        : "Enregistré. Le site est ouvert normalement aux visiteurs.",
    };
  });
}
