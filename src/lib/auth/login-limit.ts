import { createHash } from "node:crypto";
import { headers } from "next/headers";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createPublicClient } from "@/lib/supabase/public";

// Limitation des tentatives de connexion à l'Admin : 4 échecs → 5 minutes de blocage.
// Le compteur est rangé dans Supabase (table tentatives_connexion, fonctions SQL sécurisées) :
// il est partagé entre tous les serveurs de l'hébergeur, et un visiteur ne peut ni le lire ni le remettre à zéro.
// Ce fichier n'est pas une Server Action : il est appelé par signIn() (lib/actions/auth.ts), côté serveur uniquement.

export const MAX_ECHECS = 4;
export const BLOCAGE_MINUTES = 5;

// Empreinte de l'adresse IP du visiteur (l'adresse elle-même n'est jamais enregistrée).
// On lit d'abord les en-têtes posés par l'hébergeur lui-même (impossibles à imposer par le visiteur) :
// x-real-ip (Vercel), cf-connecting-ip / true-client-ip (Render, via Cloudflare), puis x-forwarded-for.
export async function loginKey(): Promise<string> {
  const h = await headers();
  const ip =
    h.get("x-real-ip")?.trim() ||
    h.get("cf-connecting-ip")?.trim() ||
    h.get("true-client-ip")?.trim() ||
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "inconnue";
  return createHash("sha256").update(`portfolio-connexion-admin|${ip}`).digest("hex");
}

// Secondes de blocage restantes (0 = connexion autorisée). En cas de souci technique : pas de blocage,
// pour ne jamais empêcher l'administratrice de se connecter (les autres protections restent actives).
export async function secondsBlocked(key: string): Promise<number> {
  const { data, error } = await createPublicClient().rpc("connexion_bloquee", { p_cle: key });
  if (error) {
    console.error("[Connexion] Lecture du compteur impossible", error.code);
    return 0;
  }
  return Number(data ?? 0);
}

// Enregistre un échec ; renvoie les secondes de blocage déclenchées (0 si la limite n'est pas atteinte)
export async function recordFailure(key: string): Promise<number> {
  const { data, error } = await createPublicClient().rpc("enregistrer_echec_connexion", { p_cle: key });
  if (error) {
    console.error("[Connexion] Enregistrement de l'échec impossible", error.code);
    return 0;
  }
  return Number(data ?? 0);
}

// Remise à zéro après une connexion réussie (avec la session de l'administratrice, seule autorisée à le faire)
export async function resetFailures(supabase: SupabaseClient, key: string): Promise<void> {
  const { error } = await supabase.rpc("reinitialiser_tentatives_connexion", { p_cle: key });
  if (error) console.error("[Connexion] Remise à zéro du compteur impossible", error.code);
}

export function blockedMessage(seconds: number): string {
  const minutes = Math.max(1, Math.ceil(seconds / 60));
  return `Trop de tentatives de connexion. Réessayez dans ${minutes} minute${minutes > 1 ? "s" : ""}.`;
}
