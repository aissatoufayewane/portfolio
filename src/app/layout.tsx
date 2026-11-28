import type { Metadata } from "next";
import { Playfair_Display, Poppins } from "next/font/google";
import { getSeoContent, getSiteIdentity } from "@/lib/data/site";
import "./globals.css";

// Police des titres (REGLES_DESIGN.md, section 3) : graisses 500 et 600, italique autorisé
const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["500", "600"],
  style: ["normal", "italic"],
  display: "swap",
});

// Police du texte : graisses 400 et 500 uniquement
const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

// Titre, description et image de partage : lus dans la table « seo » (module SEO de l'Admin)
export async function generateMetadata(): Promise<Metadata> {
  const [seo, identity] = await Promise.all([getSeoContent(), getSiteIdentity()]);
  return {
    // « template » : les autres pages affichent « Titre de la page · Nom »
    title: { default: seo.title, template: `%s · ${identity.name}` },
    description: seo.description,
    openGraph: {
      title: seo.title,
      description: seo.description,
      type: "website",
      locale: "fr_FR",
      ...(seo.imageUrl ? { images: [{ url: seo.imageUrl }] } : {}),
    },
  };
}

// Applique le thème clair/sombre avant l'affichage, pour éviter un flash de couleur
const themeScript = `
(function () {
  try {
    var saved = localStorage.getItem("theme");
    var prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    if (saved === "dark" || (!saved && prefersDark)) {
      document.documentElement.classList.add("dark");
    }
  } catch (e) {}
})();
`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="fr"
      suppressHydrationWarning
      className={`${playfair.variable} ${poppins.variable} h-full antialiased`}
    >
      <head>
        {/* Recommandation de la doc Next.js : le script ne s'exécute qu'au chargement de la page
            (text/javascript côté serveur) et React l'ignore lors des navigations (text/plain côté client). */}
        <script
          type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
          suppressHydrationWarning
          dangerouslySetInnerHTML={{ __html: themeScript }}
        />
      </head>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
