// Réponse commune à toutes les Server Actions de l'Admin
export type AdminActionResult =
  | { ok: true; message: string; /** identifiant de l'élément créé, si besoin */ id?: string }
  | { ok: false; message: string; fieldErrors?: Record<string, string[] | undefined> };

export const ACCESS_DENIED: AdminActionResult = {
  ok: false,
  message: "Votre session a expiré. Reconnectez-vous pour continuer.",
};

export const SAVE_FAILED: AdminActionResult = {
  ok: false,
  message: "L'enregistrement a échoué. Réessayez dans quelques instants.",
};

// Convertit un texte facultatif vide en « null » pour la base (le site affichera alors le français)
export const emptyToNull = (value: string | undefined) => (value && value.trim() !== "" ? value.trim() : null);
