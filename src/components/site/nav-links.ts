// PROVISOIRE : ces libellés viendront des fichiers de traduction (messages/fr.json, messages/en.json)
// Les liens commencent par « / » pour fonctionner depuis toutes les pages (accueil, page projet, 404).
export const NAV_LINKS = [
  { href: "/#accueil", label: "Accueil" },
  { href: "/#a-propos", label: "À propos" },
  { href: "/#competences", label: "Compétences" },
  { href: "/#projets", label: "Projets" },
  { href: "/#parcours", label: "Parcours" },
  { href: "/#contact", label: "Contact" },
] as const;

// PROVISOIRE : le nom viendra de la table « profil » (module Profil de l'Admin)
export const SITE_NAME = "Aissatou FAYE";
