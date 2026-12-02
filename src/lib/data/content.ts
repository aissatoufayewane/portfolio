import { cacheLife, cacheTag } from "next/cache";
import { APPARENCE_PAR_DEFAUT, type Apparence } from "@/lib/appearance";
import { createPublicClient } from "@/lib/supabase/public";
import type { Statut } from "@/lib/validations/profil-statut";

// ---------------------------------------------------------------------------
// Couche de données du site public.
// Chaque fonction « fetch… » lit UNE table de Supabase avec la clé publique (RLS appliquée)
// et met le résultat en cache (« use cache »). L'étiquette (cacheTag) permettra à l'Admin
// de rafraîchir uniquement ce qui a changé (étape 12).
// cacheLife("minutes") : une modification faite directement dans Supabase apparaît en 1 minute environ.
// ---------------------------------------------------------------------------

export const TAGS = {
  profil: "profil",
  sections: "sections",
  centresInteret: "centres_interet",
  langues: "langues",
  competences: "competences",
  projets: "projets",
  experiences: "experiences",
  liensSociaux: "liens_sociaux",
  seo: "seo",
  apparence: "apparence",
  maintenance: "maintenance",
  certifications: "certifications",
} as const;

// Erreur volontairement générique : aucun détail technique n'est montré au visiteur
function failure(table: string, error: unknown): never {
  console.error(`[Supabase] Lecture impossible de la table « ${table} »`, error);
  throw new Error("Le contenu du site est momentanément indisponible.");
}

// --- Types des lignes de la base (colonnes du script SQL) -------------------

type Bilingual<K extends string> = { [P in `${K}_fr`]: string } & { [P in `${K}_en`]: string | null };
type OptionalBilingual<K extends string> = { [P in `${K}_fr` | `${K}_en`]: string | null };

export type ProfilRow = { nom: string; photo_url: string | null; email: string; whatsapp: string; cv_url: string | null; cv_actif?: boolean; statut?: Statut } & Bilingual<"titre" | "accroche" | "intro" | "presentation" | "photo_alt"> &
  OptionalBilingual<"mot_en_valeur">;

export type SectionRow = { cle: string } & Bilingual<"titre"> & OptionalBilingual<"mot_en_valeur" | "intro">;

export type CentreInteretRow = { id: number; icone: string; ordre: number } & Bilingual<"libelle">;

export type LangueRow = { id: number; ordre: number } & Bilingual<"libelle" | "niveau">;

export type CompetenceRow = { id: number; niveau: "avance" | "intermediaire" | "notions" | null; ordre: number } & Bilingual<"nom">;

export type CategorieRow = { id: number; icone: string; ordre: number; competences: CompetenceRow[] } & Bilingual<"nom">;

export type ProjetEtapeRow = { id: number; ordre: number } & Bilingual<"titre" | "description">;

export type ProjetImageRow = { id: number; url: string; ordre: number } & Bilingual<"alt">;

export type ProjetRow = {
  id: string;
  slug: string;
  outils: string[];
  image_couverture_url: string | null;
  video_url: string | null;
  demo_url: string | null;
  publie: boolean;
  phare: boolean;
  ordre: number;
  modifie_le: string;
  projet_etapes: ProjetEtapeRow[];
  projet_images: ProjetImageRow[];
} & Bilingual<"titre" | "domaine" | "description_courte" | "image_couverture_alt"> &
  OptionalBilingual<"contexte" | "role" | "resultats">;

export type ExperienceRow = {
  id: number;
  type: "experience" | "formation";
  organisation: string;
  date_debut: string;
  date_fin: string | null;
  ordre: number;
} & Bilingual<"intitule"> &
  OptionalBilingual<"description">;

export type LienSocialRow = { id: number; reseau: string; url: string; icone: string; ordre: number };

export type SeoRow = { image_partage_url: string | null } & Bilingual<"titre" | "description">;

const byOrder = <T extends { ordre: number }>(a: T, b: T) => a.ordre - b.ordre;

// --- Lectures mises en cache -----------------------------------------------

export async function fetchProfil(): Promise<ProfilRow> {
  "use cache";
  cacheLife("minutes");
  cacheTag(TAGS.profil);
  const { data, error } = await createPublicClient().from("profil").select("*").eq("id", 1).single();
  if (error) failure("profil", error);
  return data as ProfilRow;
}

export async function fetchSections(): Promise<SectionRow[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(TAGS.sections);
  const { data, error } = await createPublicClient().from("sections").select("*");
  if (error) failure("sections", error);
  return data as SectionRow[];
}

export async function fetchCentresInteret(): Promise<CentreInteretRow[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(TAGS.centresInteret);
  const { data, error } = await createPublicClient().from("centres_interet").select("*").order("ordre");
  if (error) failure("centres_interet", error);
  return data as CentreInteretRow[];
}

export async function fetchLangues(): Promise<LangueRow[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(TAGS.langues);
  const { data, error } = await createPublicClient().from("langues").select("*").order("ordre");
  if (error) failure("langues", error);
  return data as LangueRow[];
}

export async function fetchCategoriesCompetences(): Promise<CategorieRow[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(TAGS.competences);
  const { data, error } = await createPublicClient()
    .from("categories_competences")
    .select("*, competences(*)")
    .order("ordre");
  if (error) failure("categories_competences", error);
  return (data as CategorieRow[]).map((categorie) => ({
    ...categorie,
    competences: [...categorie.competences].sort(byOrder),
  }));
}

export async function fetchProjetsPublies(): Promise<ProjetRow[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(TAGS.projets);
  // La RLS ne renvoie déjà que les projets publiés ; le filtre .eq() est une seconde sécurité
  const { data, error } = await createPublicClient()
    .from("projets")
    .select("*, projet_etapes(*), projet_images(*)")
    .eq("publie", true)
    .order("ordre");
  if (error) failure("projets", error);
  return (data as ProjetRow[]).map((projet) => ({
    ...projet,
    projet_etapes: [...projet.projet_etapes].sort(byOrder),
    projet_images: [...projet.projet_images].sort(byOrder),
  }));
}

export async function fetchExperiences(): Promise<ExperienceRow[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(TAGS.experiences);
  const { data, error } = await createPublicClient().from("experiences").select("*").order("ordre");
  if (error) failure("experiences", error);
  return data as ExperienceRow[];
}

export async function fetchLiensSociaux(): Promise<LienSocialRow[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(TAGS.liensSociaux);
  const { data, error } = await createPublicClient().from("liens_sociaux").select("*").order("ordre");
  if (error) failure("liens_sociaux", error);
  return data as LienSocialRow[];
}

// Apparence du site (couleur, polices, thème par défaut). En cas d'erreur : réglages d'origine,
// pour que le site s'affiche toujours (le design ne doit jamais bloquer la page).
export async function fetchApparence(): Promise<Apparence> {
  "use cache";
  cacheLife("minutes");
  cacheTag(TAGS.apparence);
  const { data, error } = await createPublicClient()
    .from("apparence")
    .select("couleur_principale, police_titres, police_texte, theme_par_defaut")
    .eq("id", 1)
    .single();
  if (error || !data) {
    console.error("[Supabase] Lecture impossible de la table « apparence »", error);
    return APPARENCE_PAR_DEFAUT;
  }
  return data as Apparence;
}

export type CertificationRow = {
  id: number;
  organisme: string;
  date_obtention: string;
  lien_verification: string | null;
  attestation_chemin: string | null;
  attestation_publique: boolean;
  ordre: number;
} & Bilingual<"titre">;

// Certifications affichées sur le portfolio (la RLS ne renvoie que celles marquées « afficher »).
// En cas d'erreur (table absente…) : liste vide, la section n'apparaît simplement pas.
export async function fetchCertifications(): Promise<CertificationRow[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(TAGS.certifications);
  const { data, error } = await createPublicClient()
    .from("certifications")
    .select("id, titre_fr, titre_en, organisme, date_obtention, lien_verification, attestation_chemin, attestation_publique, ordre")
    .eq("afficher", true)
    .order("ordre")
    .order("date_obtention", { ascending: false });
  if (error) {
    console.error("[Supabase] Lecture impossible de la table « certifications »", error.code);
    return [];
  }
  return data as CertificationRow[];
}

export type MaintenanceRow = { active: boolean; retour_prevu: string | null } & Bilingual<"titre" | "message">;

// Mode maintenance. En cas d'erreur (table absente, base injoignable…) : site affiché normalement,
// pour qu'un souci technique ne bloque jamais le portfolio derrière la page de maintenance.
export async function fetchMaintenance(): Promise<MaintenanceRow | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag(TAGS.maintenance);
  const { data, error } = await createPublicClient()
    .from("maintenance")
    .select("active, titre_fr, titre_en, message_fr, message_en, retour_prevu")
    .eq("id", 1)
    .maybeSingle();
  if (error) {
    console.error("[Supabase] Lecture impossible de la table « maintenance »", error);
    return null;
  }
  return data as MaintenanceRow | null;
}

export async function fetchSeo(): Promise<SeoRow> {
  "use cache";
  cacheLife("minutes");
  cacheTag(TAGS.seo);
  const { data, error } = await createPublicClient().from("seo").select("*").eq("id", 1).single();
  if (error) failure("seo", error);
  return data as SeoRow;
}
