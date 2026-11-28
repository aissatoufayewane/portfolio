import type { Metadata } from "next";
import { Fraunces, Inter, Playfair_Display, Poppins } from "next/font/google";
import { fetchApparence } from "@/lib/data/content";
import { getSeoContent, getSiteIdentity } from "@/lib/data/site";
import { getSiteUrl } from "@/lib/site-url";
import "./globals.css";

// Les 4 polices autorisées (REGLES_DESIGN.md, section 3). Le choix actif est fait dans l'Admin
// (module Apparence). Le navigateur ne télécharge que les polices réellement utilisées ;
// seules les polices d'origine sont préchargées (les alternatives se chargent à la demande).

// Titres : graisses 500 et 600, italique autorisé
const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["500", "600"],
  style: ["normal", "italic"],
  display: "swap",
});
const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  weight: ["500", "600"],
  style: ["normal", "italic"],
  display: "swap",
  preload: false,
});

// Texte : graisses 400 et 500 uniquement
const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
  preload: false,
});

// Titre, description et image de partage : lus dans la table « seo » (module SEO de l'Admin)
export async function generateMetadata(): Promise<Metadata> {
  const [seo, identity] = await Promise.all([getSeoContent(), getSiteIdentity()]);
  return {
    // Adresse du site : transforme les chemins (/projets/…) en adresses complètes pour Google et les réseaux
    metadataBase: new URL(getSiteUrl()),
    // « template » : les autres pages affichent « Titre de la page · Nom »
    title: { default: seo.title, template: `%s · ${identity.name}` },
    description: seo.description,
    alternates: { canonical: "/" },
    openGraph: {
      title: seo.title,
      description: seo.description,
      type: "website",
      locale: "fr_FR",
      url: "/",
      siteName: identity.name,
      ...(seo.imageUrl ? { images: [{ url: seo.imageUrl }] } : {}),
    },
  };
}

// Applique le thème clair/sombre AVANT l'affichage, pour éviter un flash de couleur.
// 1. le choix du visiteur (bouton lune/soleil) s'il existe ;
// 2. sinon le thème par défaut choisi dans l'Admin (systeme / clair / sombre).
function themeScript(defaultTheme: string) {
  return `
(function () {
  try {
    var saved = localStorage.getItem("theme");
    var byDefault = ${JSON.stringify(defaultTheme)};
    var prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    var dark = saved ? saved === "dark" : byDefault === "sombre" || (byDefault === "systeme" && prefersDark);
    if (dark) document.documentElement.classList.add("dark");
  } catch (e) {}
})();
`;
}

export default async function RootLayout({ children }: LayoutProps<"/">) {
  // Réglages du module Apparence (couleur, polices, thème par défaut), mis en cache
  const apparence = await fetchApparence();

  return (
    <html
      lang="fr"
      suppressHydrationWarning
      data-couleur={apparence.couleur_principale}
      data-police-titres={apparence.police_titres}
      data-police-texte={apparence.police_texte}
      className={`${playfair.variable} ${fraunces.variable} ${poppins.variable} ${inter.variable} h-full antialiased`}
    >
      <head>
        {/* Recommandation de la doc Next.js : le script ne s'exécute qu'au chargement de la page
            (text/javascript côté serveur) et React l'ignore lors des navigations (text/plain côté client). */}
        <script
          type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
          suppressHydrationWarning
          dangerouslySetInnerHTML={{ __html: themeScript(apparence.theme_par_defaut) }}
        />
      </head>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
