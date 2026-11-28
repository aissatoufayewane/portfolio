// Libellés fixes de l'interface : ils iront dans les fichiers de traduction (messages/fr.json, messages/en.json)
// quand le site deviendra bilingue. Le NOM affiché vient, lui, de la table « profil ».
// Les liens commencent par « / » pour fonctionner depuis toutes les pages (accueil, page projet, 404).
export const NAV_LINKS = [
  { href: "/#accueil", label: "Accueil" },
  { href: "/#a-propos", label: "À propos" },
  { href: "/#competences", label: "Compétences" },
  { href: "/#projets", label: "Projets" },
  { href: "/#parcours", label: "Parcours" },
  { href: "/#contact", label: "Contact" },
] as const;
