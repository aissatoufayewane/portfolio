import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/site-url";

// Consignes pour les robots des moteurs de recherche (/robots.txt) :
// tout le site public est autorisé, l'espace Admin est exclu.
// (L'Admin reste protégé par la connexion : robots.txt n'est qu'une consigne, pas une sécurité.)
export default function robots(): MetadataRoute.Robots {
  const siteUrl = getSiteUrl();
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/admin" },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
