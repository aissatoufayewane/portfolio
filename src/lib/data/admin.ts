import type { Apparence } from "@/lib/appearance";
import { createServerSupabase } from "@/lib/supabase/server";

// ---------------------------------------------------------------------------
// Données de l'Admin : lues avec la SESSION de l'administratrice (cookies),
// jamais mises en cache. La RLS autorise le rôle admin à voir aussi
// les projets masqués et les messages, ce qu'un visiteur ne peut jamais voir.
// ---------------------------------------------------------------------------

function failure(what: string, error: unknown): never {
  console.error(`[Admin] Lecture impossible : ${what}`, error);
  throw new Error("Les données de l'administration sont momentanément indisponibles.");
}

// Profil complet, pour le module Profil et Hero
export async function getProfilForAdmin() {
  const supabase = await createServerSupabase();
  const { data, error } = await supabase.from("profil").select("*").eq("id", 1).single();
  if (error) failure("profil", error);
  return data as {
    nom: string;
    titre_fr: string;
    titre_en: string | null;
    accroche_fr: string;
    accroche_en: string | null;
    mot_en_valeur_fr: string | null;
    mot_en_valeur_en: string | null;
    intro_fr: string;
    intro_en: string | null;
    photo_url: string | null;
    photo_alt_fr: string;
    photo_alt_en: string | null;
  };
}

export type AdminCentreInteret = { id: number; libelle_fr: string; libelle_en: string | null; icone: string; ordre: number };
export type AdminLangue = {
  id: number;
  libelle_fr: string;
  libelle_en: string | null;
  niveau_fr: string;
  niveau_en: string | null;
  ordre: number;
};

// Données du module À propos
export async function getAboutForAdmin() {
  const supabase = await createServerSupabase();
  const [section, profil, centres, langues] = await Promise.all([
    supabase.from("sections").select("titre_fr, titre_en, mot_en_valeur_fr, mot_en_valeur_en").eq("cle", "a-propos").single(),
    supabase.from("profil").select("presentation_fr, presentation_en").eq("id", 1).single(),
    supabase.from("centres_interet").select("*").order("ordre").order("id"),
    supabase.from("langues").select("*").order("ordre").order("id"),
  ]);
  const firstError = [section, profil, centres, langues].find((r) => r.error)?.error;
  if (firstError) failure("module À propos", firstError);

  return {
    section: section.data as { titre_fr: string; titre_en: string | null; mot_en_valeur_fr: string | null; mot_en_valeur_en: string | null },
    presentation: profil.data as { presentation_fr: string; presentation_en: string | null },
    centres: (centres.data ?? []) as AdminCentreInteret[],
    langues: (langues.data ?? []) as AdminLangue[],
  };
}

export type AdminCompetence = {
  id: number;
  categorie_id: number;
  nom_fr: string;
  nom_en: string | null;
  niveau: "avance" | "intermediaire" | "notions" | null;
  ordre: number;
};
export type AdminCategorie = {
  id: number;
  nom_fr: string;
  nom_en: string | null;
  icone: string;
  ordre: number;
  competences: AdminCompetence[];
};

// Données du module Compétences : section + catégories avec leurs compétences (triées)
export async function getSkillsForAdmin() {
  const supabase = await createServerSupabase();
  const [section, categories] = await Promise.all([
    supabase
      .from("sections")
      .select("titre_fr, titre_en, mot_en_valeur_fr, mot_en_valeur_en, intro_fr, intro_en")
      .eq("cle", "competences")
      .single(),
    supabase.from("categories_competences").select("*, competences(*)").order("ordre").order("id"),
  ]);
  const firstError = [section, categories].find((r) => r.error)?.error;
  if (firstError) failure("module Compétences", firstError);

  const byOrder = (a: { ordre: number; id: number }, b: { ordre: number; id: number }) => a.ordre - b.ordre || a.id - b.id;
  return {
    section: section.data as {
      titre_fr: string;
      titre_en: string | null;
      mot_en_valeur_fr: string | null;
      mot_en_valeur_en: string | null;
      intro_fr: string | null;
      intro_en: string | null;
    },
    categories: ((categories.data ?? []) as AdminCategorie[]).map((c) => ({ ...c, competences: [...c.competences].sort(byOrder) })),
  };
}

export type AdminProjetSummary = {
  id: string;
  slug: string;
  titre_fr: string;
  domaine_fr: string;
  image_couverture_url: string | null;
  image_couverture_alt_fr: string;
  publie: boolean;
  phare: boolean;
  ordre: number;
};

// Liste de TOUS les projets (publiés et masqués) + texte de la section
export async function getProjectsListForAdmin() {
  const supabase = await createServerSupabase();
  const [section, projets] = await Promise.all([
    supabase
      .from("sections")
      .select("titre_fr, titre_en, mot_en_valeur_fr, mot_en_valeur_en, intro_fr, intro_en")
      .eq("cle", "projets")
      .single(),
    supabase
      .from("projets")
      .select("id, slug, titre_fr, domaine_fr, image_couverture_url, image_couverture_alt_fr, publie, phare, ordre")
      .order("ordre")
      .order("id"),
  ]);
  const firstError = [section, projets].find((r) => r.error)?.error;
  if (firstError) failure("liste des projets", firstError);
  return {
    section: section.data as {
      titre_fr: string;
      titre_en: string | null;
      mot_en_valeur_fr: string | null;
      mot_en_valeur_en: string | null;
      intro_fr: string | null;
      intro_en: string | null;
    },
    projets: (projets.data ?? []) as AdminProjetSummary[],
  };
}

export type AdminEtape = {
  id: number;
  titre_fr: string;
  titre_en: string | null;
  description_fr: string;
  description_en: string | null;
  ordre: number;
};

export type AdminProjet = {
  id: string;
  slug: string;
  titre_fr: string;
  titre_en: string | null;
  domaine_fr: string;
  domaine_en: string | null;
  description_courte_fr: string;
  description_courte_en: string | null;
  outils: string[];
  image_couverture_url: string | null;
  image_couverture_alt_fr: string;
  image_couverture_alt_en: string | null;
  video_url: string | null;
  demo_url: string | null;
  contexte_fr: string | null;
  contexte_en: string | null;
  role_fr: string | null;
  role_en: string | null;
  resultats_fr: string | null;
  resultats_en: string | null;
  publie: boolean;
  phare: boolean;
  projet_etapes: AdminEtape[];
  projet_images: AdminImage[];
};

export type AdminImage = { id: number; url: string; alt_fr: string; alt_en: string | null; ordre: number };

// Un projet complet avec ses étapes (ou null s'il n'existe pas)
export async function getProjectForAdmin(id: string): Promise<AdminProjet | null> {
  const supabase = await createServerSupabase();
  const { data, error } = await supabase
    .from("projets")
    .select("*, projet_etapes(*), projet_images(*)")
    .eq("id", id)
    .maybeSingle();
  if (error) failure("projet", error);
  if (!data) return null;
  const projet = data as AdminProjet;
  const byOrder = (a: { ordre: number; id: number }, b: { ordre: number; id: number }) => a.ordre - b.ordre || a.id - b.id;
  return {
    ...projet,
    projet_etapes: [...projet.projet_etapes].sort(byOrder),
    projet_images: [...projet.projet_images].sort(byOrder),
  };
}

export type AdminExperience = {
  id: number;
  type: "experience" | "formation";
  intitule_fr: string;
  intitule_en: string | null;
  organisation: string;
  date_debut: string;
  date_fin: string | null;
  description_fr: string | null;
  description_en: string | null;
  ordre: number;
};

// Données du module Expériences et formations, triées comme sur le site (la plus récente d'abord)
export async function getExperiencesForAdmin() {
  const supabase = await createServerSupabase();
  const [section, experiences] = await Promise.all([
    supabase
      .from("sections")
      .select("titre_fr, titre_en, mot_en_valeur_fr, mot_en_valeur_en, intro_fr, intro_en")
      .eq("cle", "parcours")
      .single(),
    supabase.from("experiences").select("*").order("date_debut", { ascending: false }).order("ordre"),
  ]);
  const firstError = [section, experiences].find((r) => r.error)?.error;
  if (firstError) failure("module Expériences", firstError);
  return {
    section: section.data as {
      titre_fr: string;
      titre_en: string | null;
      mot_en_valeur_fr: string | null;
      mot_en_valeur_en: string | null;
      intro_fr: string | null;
      intro_en: string | null;
    },
    experiences: (experiences.data ?? []) as AdminExperience[],
  };
}

export type AdminLienSocial = { id: number; reseau: string; url: string; icone: string; ordre: number };

// Données du module Contact et réseaux
export async function getContactForAdmin() {
  const supabase = await createServerSupabase();
  const [section, profil, liens] = await Promise.all([
    supabase
      .from("sections")
      .select("titre_fr, titre_en, mot_en_valeur_fr, mot_en_valeur_en, intro_fr, intro_en")
      .eq("cle", "contact")
      .single(),
    supabase.from("profil").select("email, whatsapp").eq("id", 1).single(),
    supabase.from("liens_sociaux").select("*").order("ordre").order("id"),
  ]);
  const firstError = [section, profil, liens].find((r) => r.error)?.error;
  if (firstError) failure("module Contact", firstError);
  return {
    section: section.data as {
      titre_fr: string;
      titre_en: string | null;
      mot_en_valeur_fr: string | null;
      mot_en_valeur_en: string | null;
      intro_fr: string | null;
      intro_en: string | null;
    },
    coordonnees: profil.data as { email: string; whatsapp: string },
    liens: (liens.data ?? []) as AdminLienSocial[],
  };
}

// CV actuel : adresse publique + date d'envoi du fichier (lue dans le stockage)
export async function getCvForAdmin() {
  const supabase = await createServerSupabase();
  const { data, error } = await supabase.from("profil").select("cv_url, nom").eq("id", 1).single();
  if (error) failure("CV", error);
  const cvUrl = (data?.cv_url as string | null) ?? null;
  let uploadedAt: string | null = null;
  let size: number | null = null;
  if (cvUrl) {
    const fileName = cvUrl.split("/").pop()?.split("?")[0];
    const { data: files } = await supabase.storage.from("documents").list("cv", { search: fileName });
    const file = files?.find((f) => f.name === fileName);
    uploadedAt = file?.created_at ?? null;
    size = (file?.metadata as { size?: number } | undefined)?.size ?? null;
  }
  return { cvUrl, uploadedAt, size, nom: data?.nom as string };
}

// Réglages actuels du module SEO (lus en direct)
export async function getSeoForAdmin() {
  const supabase = await createServerSupabase();
  const { data, error } = await supabase
    .from("seo")
    .select("titre_fr, titre_en, description_fr, description_en, image_partage_url")
    .eq("id", 1)
    .single();
  if (error) failure("SEO", error);
  return data as {
    titre_fr: string;
    titre_en: string | null;
    description_fr: string;
    description_en: string | null;
    image_partage_url: string | null;
  };
}

// Réglages actuels du module Apparence (lus en direct)
export async function getApparenceForAdmin() {
  const supabase = await createServerSupabase();
  const { data, error } = await supabase
    .from("apparence")
    .select("couleur_principale, police_titres, police_texte, theme_par_defaut")
    .eq("id", 1)
    .single();
  if (error) failure("apparence", error);
  return data as Apparence;
}

export type MessageFilter = "tous" | "non-lus" | "lus";
export type AdminMessage = { id: number; nom: string; email: string; message: string; envoye_le: string; lu: boolean };
export const MESSAGES_PER_PAGE = 20;

// Messages du module Messages : filtre, page, et nombre de messages par catégorie
export async function getMessagesForAdmin(filter: MessageFilter, page: number) {
  const supabase = await createServerSupabase();
  const count = { count: "exact" as const, head: true };
  const from = (page - 1) * MESSAGES_PER_PAGE;

  let query = supabase
    .from("messages")
    .select("id, nom, email, message, envoye_le, lu", { count: "exact" })
    .order("envoye_le", { ascending: false })
    .range(from, from + MESSAGES_PER_PAGE - 1);
  if (filter === "non-lus") query = query.eq("lu", false);
  if (filter === "lus") query = query.eq("lu", true);

  const [list, total, unread] = await Promise.all([
    query,
    supabase.from("messages").select("id", count),
    supabase.from("messages").select("id", count).eq("lu", false),
  ]);
  const firstError = [list, total, unread].find((r) => r.error)?.error;
  if (firstError) failure("messages", firstError);

  const all = total.count ?? 0;
  const nonLus = unread.count ?? 0;
  return {
    messages: (list.data ?? []) as AdminMessage[],
    filteredCount: list.count ?? 0,
    counts: { tous: all, "non-lus": nonLus, lus: all - nonLus } satisfies Record<MessageFilter, number>,
  };
}

// Nombre de messages non lus (badge du menu)
export async function getUnreadMessagesCount(): Promise<number> {
  const supabase = await createServerSupabase();
  const { count, error } = await supabase
    .from("messages")
    .select("id", { count: "exact", head: true })
    .eq("lu", false);
  if (error) failure("messages non lus", error);
  return count ?? 0;
}

export type DashboardStats = {
  publishedProjects: number;
  hiddenProjects: number;
  unreadMessages: number;
  totalMessages: number;
  skills: number;
  experiences: number;
  latestMessages: { id: number; nom: string; message: string; envoye_le: string; lu: boolean }[];
};

// Chiffres du tableau de bord (requêtes lancées en parallèle)
export async function getDashboardStats(): Promise<DashboardStats> {
  const supabase = await createServerSupabase();
  const count = { count: "exact" as const, head: true };

  const [published, hidden, unread, total, skills, experiences, latest] = await Promise.all([
    supabase.from("projets").select("id", count).eq("publie", true),
    supabase.from("projets").select("id", count).eq("publie", false),
    supabase.from("messages").select("id", count).eq("lu", false),
    supabase.from("messages").select("id", count),
    supabase.from("competences").select("id", count),
    supabase.from("experiences").select("id", count),
    supabase.from("messages").select("id, nom, message, envoye_le, lu").order("envoye_le", { ascending: false }).limit(3),
  ]);

  const firstError = [published, hidden, unread, total, skills, experiences, latest].find((r) => r.error)?.error;
  if (firstError) failure("statistiques du tableau de bord", firstError);

  return {
    publishedProjects: published.count ?? 0,
    hiddenProjects: hidden.count ?? 0,
    unreadMessages: unread.count ?? 0,
    totalMessages: total.count ?? 0,
    skills: skills.count ?? 0,
    experiences: experiences.count ?? 0,
    latestMessages: latest.data ?? [],
  };
}
