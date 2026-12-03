// Adresse publique du site, utilisée pour le plan du site, robots.txt, les adresses officielles et les images de partage.
// 1. NEXT_PUBLIC_SITE_URL si elle est renseignée (pas un secret : c'est l'adresse publique) — à utiliser
//    pour choisir l'adresse PRINCIPALE quand le site est hébergé à plusieurs endroits ;
// 2. sinon l'adresse de production fournie automatiquement par Vercel ;
// 3. sinon l'adresse fournie automatiquement par Render (ex. https://mon-site.onrender.com) ;
// 4. sinon l'adresse locale (développement).
export function getSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return explicit.replace(/\/+$/, "");
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercel) return `https://${vercel}`;
  const render = process.env.RENDER_EXTERNAL_URL;
  if (render) return render.replace(/\/+$/, "");
  return "http://localhost:3000";
}
