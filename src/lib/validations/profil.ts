import { z } from "zod";

// Texte français : obligatoire, avec la même longueur maximale que la base de données
const requiredFr = (max: number, label: string) =>
  z.string().trim().min(1, `${label} (français) est obligatoire.`).max(max, `${max} caractères maximum.`);

// Texte anglais : facultatif (vide = le français s'affiche sur le site)
const optionalText = (max: number) => z.string().trim().max(max, `${max} caractères maximum.`);

// Schéma UNIQUE du module Profil et Hero (formulaire + serveur), limites = colonnes de la table « profil »
export const profilSchema = z.object({
  nom: z.string().trim().min(2, "Le nom doit contenir au moins 2 caractères.").max(80, "80 caractères maximum."),
  titre_fr: requiredFr(80, "Le titre"),
  titre_en: optionalText(80),
  accroche_fr: requiredFr(200, "L'accroche"),
  accroche_en: optionalText(200),
  mot_en_valeur_fr: optionalText(40),
  mot_en_valeur_en: optionalText(40),
  intro_fr: requiredFr(400, "La présentation courte"),
  intro_en: optionalText(400),
  photo_alt_fr: requiredFr(150, "Le texte alternatif de la photo"),
  photo_alt_en: optionalText(150),
});

export type ProfilInput = z.infer<typeof profilSchema>;

// Règles d'envoi d'image (REGLES_PROJET.md, section 4)
export const IMAGE_MAX_BYTES = 2 * 1024 * 1024; // 2 Mo
export const IMAGE_ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
