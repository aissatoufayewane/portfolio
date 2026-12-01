"use server";

import { headers } from "next/headers";
import { hasAdminRole } from "@/lib/auth/admin";
import { createPublicClient } from "@/lib/supabase/public";
import { createServerSupabase } from "@/lib/supabase/server";

// Robots courants (moteurs de recherche, aperçus de liens, outils de test) : jamais comptés
const BOT_PATTERN = /bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|lighthouse|headless|curl|wget|python|axios/i;
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const PATH_PATTERN = /^\/[A-Za-z0-9/_-]{0,159}$/;

// Enregistre une page vue, de façon anonyme (Server Action appelée par le compteur du site).
// Aucune adresse IP, aucun cookie : seulement le jour, la page et un identifiant au hasard recréé chaque jour.
// Ne renvoie rien au navigateur : un échec ne doit jamais gêner la visite.
export async function recordVisit(visitorId: unknown, path: unknown): Promise<void> {
  try {
    // 1. Données reçues du navigateur : revérifiées ici
    if (typeof visitorId !== "string" || !UUID_PATTERN.test(visitorId)) return;
    if (typeof path !== "string" || !PATH_PATTERN.test(path)) return;

    // 2. Pas de comptage pendant le développement en local
    if (process.env.NODE_ENV !== "production") return;

    // 3. Robots exclus
    const userAgent = (await headers()).get("user-agent") ?? "";
    if (!userAgent || BOT_PATTERN.test(userAgent)) return;

    // 4. L'administratrice connectée n'est pas comptée
    const { data } = await (await createServerSupabase()).auth.getClaims();
    if (hasAdminRole(data?.claims)) return;

    // 5. Enregistrement. Une même page n'est comptée qu'une fois par jour et par visiteur :
    // la base refuse le doublon (code 23505), ce qui est normal et n'est donc pas une erreur.
    const { error } = await createPublicClient().from("visites").insert({ visiteur: visitorId, page: path });
    if (error && error.code !== "23505") console.error("[Visites] Enregistrement impossible", error.code);
  } catch {
    console.error("[Visites] Enregistrement impossible");
  }
}
