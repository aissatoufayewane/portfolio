"use server";

import { z } from "zod";
import { SAVE_FAILED, type AdminActionResult } from "@/lib/actions/admin/result";
import { runAdminAction } from "@/lib/actions/admin/run";

// Identifiant d'un message : nombre entier positif (z.coerce accepte aussi "12")
const messageIdSchema = z.coerce.number().int().positive();
const INVALID: AdminActionResult = { ok: false, message: "Message introuvable." };

// Marque un message comme lu ou non lu
export async function setMessageRead(id: unknown, lu: unknown): Promise<AdminActionResult> {
  return runAdminAction("message lu", async (supabase) => {
    const parsedId = messageIdSchema.safeParse(id);
    const parsedLu = z.boolean().safeParse(lu);
    if (!parsedId.success || !parsedLu.success) return INVALID;

    const { data, error } = await supabase
      .from("messages")
      .update({ lu: parsedLu.data })
      .eq("id", parsedId.data)
      .select("id");
    if (error) {
      console.error("[Admin] Message lu", error);
      return SAVE_FAILED;
    }
    if (!data?.length) return INVALID;
    return { ok: true, message: parsedLu.data ? "Message marqué comme lu." : "Message marqué comme non lu." };
  });
}

// Supprime définitivement un message
export async function deleteMessage(id: unknown): Promise<AdminActionResult> {
  return runAdminAction("suppression message", async (supabase) => {
    const parsedId = messageIdSchema.safeParse(id);
    if (!parsedId.success) return INVALID;

    const { data, error } = await supabase.from("messages").delete().eq("id", parsedId.data).select("id");
    if (error) {
      console.error("[Admin] Suppression message", error);
      return SAVE_FAILED;
    }
    if (!data?.length) return INVALID;
    return { ok: true, message: "Message supprimé." };
  });
}
