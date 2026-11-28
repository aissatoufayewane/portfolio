import { z } from "zod";
import { COULEURS, POLICES_TEXTE, POLICES_TITRES, THEMES } from "@/lib/appearance";

const keys = <T extends object>(obj: T) => Object.keys(obj) as [keyof T & string, ...(keyof T & string)[]];

// Seules les valeurs autorisées par REGLES_DESIGN.md sont acceptées (formulaire + serveur + base)
export const apparenceSchema = z.object({
  couleur_principale: z.enum(keys(COULEURS), { message: "Couleur non autorisée." }),
  police_titres: z.enum(keys(POLICES_TITRES), { message: "Police non autorisée." }),
  police_texte: z.enum(keys(POLICES_TEXTE), { message: "Police non autorisée." }),
  theme_par_defaut: z.enum(keys(THEMES), { message: "Thème non autorisé." }),
});
export type ApparenceInput = z.infer<typeof apparenceSchema>;
