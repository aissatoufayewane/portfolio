import type { SupabaseClient } from "@supabase/supabase-js";
import { AdminAccessError, requireAdmin } from "@/lib/auth/require-admin";
import { ACCESS_DENIED, SAVE_FAILED, type AdminActionResult } from "@/lib/actions/admin/result";

// Enveloppe commune des Server Actions de l'Admin :
// 1. vérifie la session et le rôle admin (requireAdmin) AVANT tout le reste ;
// 2. transforme toute erreur inattendue en message simple, sans détail technique.
export async function runAdminAction(
  label: string,
  action: (supabase: SupabaseClient) => Promise<AdminActionResult>,
): Promise<AdminActionResult> {
  try {
    const supabase = await requireAdmin();
    return await action(supabase);
  } catch (error) {
    if (error instanceof AdminAccessError) return ACCESS_DENIED;
    console.error(`[Admin] Erreur inattendue (${label})`, error);
    return SAVE_FAILED;
  }
}
