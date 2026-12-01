import type { Metadata } from "next";
import { getMaintenanceContent, getSeoContent, getSiteIdentity } from "@/lib/data/site";
import { getDictionary, localePath, type Locale } from "@/lib/i18n";
import { getSiteUrl } from "@/lib/site-url";

// Balises « hreflang » : indiquent à Google que la page existe en français et en anglais
export function languageAlternates(path: string) {
  return {
    fr: localePath("fr", path),
    en: localePath("en", path),
    "x-default": localePath("fr", path),
  };
}

// Métadonnées du site (titre, description, partage), lues dans la table « seo » (module SEO de l'Admin)
export async function buildSiteMetadata(locale: Locale): Promise<Metadata> {
  const [seo, identity, maintenance] = await Promise.all([
    getSeoContent(locale),
    getSiteIdentity(locale),
    getMaintenanceContent(locale),
  ]);
  const home = localePath(locale, "/");
  return {
    // Pendant la maintenance : Google ne doit ni enregistrer ni suivre la page temporaire
    ...(maintenance ? { robots: { index: false, follow: false } } : {}),
    // Adresse du site : transforme les chemins (/projets/…) en adresses complètes pour Google et les réseaux
    metadataBase: new URL(getSiteUrl()),
    // « template » : les autres pages affichent « Titre de la page · Nom »
    title: { default: seo.title, template: `%s · ${identity.name}` },
    description: seo.description,
    alternates: { canonical: home, languages: languageAlternates("/") },
    openGraph: {
      title: seo.title,
      description: seo.description,
      type: "website",
      locale: getDictionary(locale).meta.ogLocale,
      url: home,
      siteName: identity.name,
      ...(seo.imageUrl ? { images: [{ url: seo.imageUrl }] } : {}),
    },
  };
}
