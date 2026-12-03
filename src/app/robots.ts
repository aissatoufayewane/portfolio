import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/site-url";

// Consignes pour les robots des moteurs de recherche (/robots.txt) :
// tout le site public est autorisé.
export default function robots(): MetadataRoute.Robots {
  const siteUrl = getSiteUrl();
  return {
    // L'adresse de l'Admin n'est PAS indiquée ici : robots.txt est public, la citer la révélerait.
    // (Les pages de l'Admin portent déjà la consigne « noindex » et sont protégées par la connexion.)
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
