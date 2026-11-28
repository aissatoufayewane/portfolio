// Adresse publique du site, utilisée pour le plan du site, robots.txt et les images de partage.
// 1. NEXT_PUBLIC_SITE_URL si elle est renseignée (pas un secret : c'est l'adresse publique) ;
// 2. sinon l'adresse de production fournie automatiquement par Vercel ;
// 3. sinon l'adresse locale (développement).
export function getSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return explicit.replace(/\/+$/, "");
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercel) return `https://${vercel}`;
  return "http://localhost:3000";
}
