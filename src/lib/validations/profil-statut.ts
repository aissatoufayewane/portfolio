import { z } from "zod";

// Badge de disponibilité du profil (colonne profil.statut, mêmes valeurs que la contrainte CHECK)
export const STATUTS = ["aucun", "en_poste", "en_stage", "disponible", "freelance"] as const;
export type Statut = (typeof STATUTS)[number];
export const statutSchema = z.enum(STATUTS, { message: "Choisissez un badge dans la liste." });

// Libellés de l'Admin (le site utilise les dictionnaires FR / EN)
export const STATUT_LABELS: Record<Statut, string> = {
  aucun: "Aucun badge",
  en_poste: "En poste",
  en_stage: "En stage",
  disponible: "Disponible",
  freelance: "Disponible en freelance",
};
