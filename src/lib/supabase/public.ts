import { createClient } from "@supabase/supabase-js";
import { getSupabaseEnv } from "@/lib/supabase/env";

// Client « visiteur » : clé publique, sans session ni cookie.
// Utilisé pour lire le contenu public (mis en cache) et pour enregistrer les messages du formulaire.
// Il est soumis aux règles RLS : il ne voit que ce qu'un visiteur a le droit de voir.
export function createPublicClient() {
  const { url, key } = getSupabaseEnv();
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
