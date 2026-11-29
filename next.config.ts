import type { NextConfig } from "next";

// Autorise next/image à optimiser les images stockées dans Supabase Storage (et seulement celles-là)
const supabaseHost = process.env.NEXT_PUBLIC_SUPABASE_URL
  ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname
  : undefined;

// En-têtes de sécurité envoyés avec chaque page (rapport de sécurité, section 8).
// CSP volontairement « légère » : une CSP stricte sur les scripts exigerait des « nonces »
// (signature unique par visite), ce qui empêcherait de préparer les pages à l'avance (site plus lent).
const CONTENT_SECURITY_POLICY = [
  "frame-ancestors 'none'", // le site ne peut pas être affiché dans un cadre d'un autre site (clickjacking)
  "object-src 'none'", // aucun objet intégré (Flash, applets…)
  "base-uri 'self'", // empêche de détourner l'adresse de base des liens
  "form-action 'self'", // les formulaires ne peuvent envoyer des données qu'au site lui-même
].join("; ");

const SECURITY_HEADERS = [
  { key: "Content-Security-Policy", value: CONTENT_SECURITY_POLICY },
  { key: "X-Frame-Options", value: "DENY" }, // même protection, pour les anciens navigateurs
  { key: "X-Content-Type-Options", value: "nosniff" }, // le navigateur ne devine pas le type d'un fichier
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" }, // n'envoie que le nom du site aux autres sites
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" }, // inutiles ici
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  async headers() {
    return [{ source: "/:path*", headers: SECURITY_HEADERS }];
  },
  experimental: {
    // Les Server Actions acceptent 1 Mo par défaut. On autorise 4,5 Mo (le maximum accepté par Vercel)
    // pour le CV en PDF de 4 Mo maximum, + la marge du formulaire. Les limites réelles
    // (images : 2 Mo, CV : 4 Mo) sont vérifiées dans le code et par les buckets Supabase.
    serverActions: { bodySizeLimit: "4.5mb" },
    // Page 404 globale (app/global-not-found.tsx) : nécessaire car le site a trois mises en page
    // racines (français, anglais, Admin) ; elle couvre les adresses qui ne correspondent à aucune page.
    globalNotFound: true,
  },
  images: {
    remotePatterns: supabaseHost
      ? [{ protocol: "https", hostname: supabaseHost, pathname: "/storage/v1/object/public/**" }]
      : [],
  },
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
