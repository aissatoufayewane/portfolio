import { createBrowserClient } from "@supabase/ssr";

// Client « navigateur » : servira dans l'Admin pour la connexion (étape 10).
// process.env.NEXT_PUBLIC_… est remplacé par la valeur lors de la construction du site
// (ces deux valeurs sont publiques par nature ; la sécurité repose sur la RLS).
export function createBrowserSupabase() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  );
}
