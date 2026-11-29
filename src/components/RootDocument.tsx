import { Fraunces, Inter, Playfair_Display, Poppins } from "next/font/google";
import { fetchApparence } from "@/lib/data/content";
import "@/app/globals.css";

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

// Structure HTML commune aux trois mises en page racines : site français, site anglais, Admin.
// « lang » indique la langue de la page aux lecteurs d'écran et aux moteurs de recherche.
export async function RootDocument({ lang, children }: { lang: string; children: React.ReactNode }) {
  // Réglages du module Apparence (couleur, polices, thème par défaut), mis en cache
  const apparence = await fetchApparence();

  return (
    <html
      lang={lang}
      suppressHydrationWarning
      data-couleur={apparence.couleur_principale}
      data-police-titres={apparence.police_titres}
      data-police-texte={apparence.police_texte}
      className={`${playfair.variable} ${fraunces.variable} ${poppins.variable} ${inter.variable} h-full antialiased`}
    >
      {/* eslint-disable-next-line @next/next/no-head-element -- App Router : <head> est autorisé dans la structure racine (la règle vise l'ancien « pages/ ») */}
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
