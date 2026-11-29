import type { NextConfig } from "next";

// Autorise next/image à optimiser les images stockées dans Supabase Storage (et seulement celles-là)
const supabaseHost = process.env.NEXT_PUBLIC_SUPABASE_URL
  ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname
  : undefined;

const nextConfig: NextConfig = {
  cacheComponents: true,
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
