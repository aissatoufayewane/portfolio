import { en } from "@/lib/i18n/en";
import { fr, type Dictionary } from "@/lib/i18n/fr";
import type { Locale } from "@/lib/i18n/locales";

export { LOCALES, isLocale, localePath, stripLocale, type Locale } from "@/lib/i18n/locales";
export type { Dictionary };

const DICTIONARIES: Record<Locale, Dictionary> = { fr, en };

// Dictionnaire d'une langue. À utiliser dans les composants serveur :
// les composants « client » reçoivent seulement les textes dont ils ont besoin.
export function getDictionary(locale: Locale): Dictionary {
  return DICTIONARIES[locale];
}
