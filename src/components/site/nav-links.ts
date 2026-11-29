import { localePath, type Dictionary, type Locale } from "@/lib/i18n";

// Sections de la page d'accueil (identifiants des ancres, identiques dans les deux langues).
// Les libellés viennent du dictionnaire de la langue ; le NOM affiché vient de la table « profil ».
const SECTION_IDS = ["accueil", "a-propos", "competences", "projets", "parcours", "contact"] as const;

// Les liens commencent par l'adresse de l'accueil pour fonctionner depuis toutes les pages
// (accueil, page projet, 404) : « /#projets » en français, « /en#projets » en anglais.
export function getNavLinks(locale: Locale, dict: Dictionary) {
  const home = localePath(locale, "/");
  return SECTION_IDS.map((id) => ({ href: `${home}#${id}`, label: dict.nav.links[id] }));
}
