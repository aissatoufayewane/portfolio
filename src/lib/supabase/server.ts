import { cookies } from "next/headers";
import { connection } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { getSupabaseEnv } from "@/lib/supabase/env";

// Client « serveur avec session » : lit les cookies de connexion.
// Servira à l'espace Admin (étape 10) : les règles RLS reconnaîtront alors l'administratrice.
export async function createServerSupabase() {
  // Ce client dépend toujours de la requête (cookies, heure d'expiration de la session) :
  // connection() indique à Next.js 16 de ne jamais pré-générer ce qui l'utilise.
  await connection();
  const { url, key } = getSupabaseEnv();
  const cookieStore = await cookies();

  return createServerClient(url, key, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Appelé depuis un composant serveur (lecture seule) : le rafraîchissement
          // de la session sera fait par le proxy de l'étape 10.
        }
      },
    },
  });
}
