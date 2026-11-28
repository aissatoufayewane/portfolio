// Choix d'apparence autorisés (REGLES_DESIGN.md, sections 2 et 3).
// Ce sont les SEULES valeurs acceptées par le formulaire, le serveur et la base de données.

export const COULEURS = {
  bordeaux: { label: "Bordeaux", primary: "#7A2E3E", accent: "#A8475C", accentDark: "#E39AAA" },
  prune: { label: "Prune", primary: "#5E2A4A", accent: "#8A4675", accentDark: "#D9A1C7" },
  framboise: { label: "Framboise", primary: "#8E2C48", accent: "#B03A5E", accentDark: "#F09AB2" },
} as const;

export const POLICES_TITRES = {
  playfair: { label: "Playfair Display", cssVar: "var(--font-playfair)" },
  fraunces: { label: "Fraunces", cssVar: "var(--font-fraunces)" },
} as const;

export const POLICES_TEXTE = {
  poppins: { label: "Poppins", cssVar: "var(--font-poppins)" },
  inter: { label: "Inter", cssVar: "var(--font-inter)" },
} as const;

export const THEMES = {
  systeme: { label: "Suivre l'ordinateur du visiteur", description: "Clair ou sombre selon le réglage de son appareil." },
  clair: { label: "Toujours clair", description: "À la première visite, le site s'affiche en clair." },
  sombre: { label: "Toujours sombre", description: "À la première visite, le site s'affiche en sombre." },
} as const;

export type Couleur = keyof typeof COULEURS;
export type PoliceTitres = keyof typeof POLICES_TITRES;
export type PoliceTexte = keyof typeof POLICES_TEXTE;
export type ThemeParDefaut = keyof typeof THEMES;

export type Apparence = {
  couleur_principale: Couleur;
  police_titres: PoliceTitres;
  police_texte: PoliceTexte;
  theme_par_defaut: ThemeParDefaut;
};

// Réglages d'origine (REGLES_DESIGN.md)
export const APPARENCE_PAR_DEFAUT: Apparence = {
  couleur_principale: "bordeaux",
  police_titres: "playfair",
  police_texte: "poppins",
  theme_par_defaut: "systeme",
};
