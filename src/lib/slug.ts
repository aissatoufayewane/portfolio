// Transforme un titre en « slug » utilisable dans une adresse web.
// « JOJ Dakar 2026 » → « joj-dakar-2026 » ; « Étude de cas : Café » → « etude-de-cas-cafe »
export function slugify(text: string): string {
  return text
    .normalize("NFD") // sépare les lettres de leurs accents (é → e + ´)
    .replace(/[̀-ͯ]/g, "") // retire les accents
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-") // tout ce qui n'est pas lettre ou chiffre devient un tiret
    .replace(/^-+|-+$/g, "") // pas de tiret au début ni à la fin
    .slice(0, 80);
}

export const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;
