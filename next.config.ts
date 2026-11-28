import type { NextConfig } from "next";

// Autorise next/image à optimiser les images stockées dans Supabase Storage (et seulement celles-là)
const supabaseHost = process.env.NEXT_PUBLIC_SUPABASE_URL
  ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname
  : undefined;

const nextConfig: NextConfig = {
  cacheComponents: true,
  experimental: {
    // Les Server Actions acceptent 1 Mo par défaut : on autorise 3 Mo pour l'envoi
    // d'images de 2 Mo maximum (+ la marge du formulaire). La limite réelle de 2 Mo
    // est vérifiée dans le code et par le bucket Supabase.
    serverActions: { bodySizeLimit: "3mb" },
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
