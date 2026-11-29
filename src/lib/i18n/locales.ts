// Langues du site (fichier léger, utilisable dans le navigateur : il ne contient aucun dictionnaire).
// Le français est la langue par défaut (adresses sans préfixe), l'anglais est servi sous /en.
export const LOCALES = ["fr", "en"] as const;
export type Locale = (typeof LOCALES)[number];

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (LOCALES as readonly string[]).includes(value);
}

// Adresse d'une page dans une langue : localePath("en", "/projets/x") → "/en/projets/x"
export function localePath(locale: Locale, path: string = "/"): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  if (locale === "fr") return clean;
  return clean === "/" ? "/en" : `/en${clean}`;
}

// Retire le préfixe de langue d'une adresse : "/en/projets/x" → "/projets/x"
export function stripLocale(pathname: string): string {
  if (pathname === "/en") return "/";
  return pathname.startsWith("/en/") ? pathname.slice(3) : pathname;
}
