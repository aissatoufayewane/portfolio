// Adresse publique de l'espace Admin.
//
// Les pages de l'Admin sont rangées dans le dossier app/admin, mais elles ne sont JAMAIS servies à l'adresse /admin :
// le proxy (src/proxy.ts) les sert à l'adresse choisie dans la variable d'environnement ADMIN_PATH
// (ex. « /espace-af-k7p2 ») et répond « page introuvable » pour /admin.
// ADMIN_PATH n'est pas dans le code : l'adresse ne figure donc pas sur GitHub.
// Sans ADMIN_PATH (développement en local), l'Admin reste à /admin.

export const ADMIN_INTERNAL_BASE = "/admin";

// Adresses déjà utilisées par le site public : interdites comme adresse de l'Admin
const RESERVED = ["/en", "/projets", "/attestations", "/sitemap.xml", "/robots.txt", "/_next", "/api"];

export function getAdminBase(): string {
  const raw = process.env.ADMIN_PATH?.trim();
  if (!raw) return ADMIN_INTERNAL_BASE;
  const value = `/${raw.replace(/^\/+|\/+$/g, "")}`;
  // Lettres minuscules, chiffres et tirets uniquement, 6 à 60 caractères
  if (!/^\/[a-z0-9-]{6,60}$/.test(value) || RESERVED.some((r) => value === r || value.startsWith(`${r}/`))) {
    console.error("[Admin] ADMIN_PATH invalide : l'Admin reste à /admin. Utilisez 6 à 60 lettres minuscules, chiffres ou tirets.");
    return ADMIN_INTERNAL_BASE;
  }
  return value;
}

// Construit un lien de l'Admin : adminHref("/messages") → « /espace-af-k7p2/messages »
export function adminHref(path = ""): string {
  return joinAdminPath(getAdminBase(), path);
}

export function joinAdminPath(base: string, path = ""): string {
  if (!path || path === "/") return base;
  return `${base}${path.startsWith("/") ? path : `/${path}`}`;
}
