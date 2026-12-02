import type { AboutProps } from "@/components/site/sections/About";
import type { CertificationsProps } from "@/components/site/sections/Certifications";
import type { ContactProps } from "@/components/site/sections/Contact";
import type { ExperienceProps } from "@/components/site/sections/Experience";
import type { HeroProps } from "@/components/site/sections/Hero";
import type { ProjectSummary, ProjectsProps } from "@/components/site/sections/Projects";
import type { SkillLevel, SkillsProps } from "@/components/site/sections/Skills";
import {
  fetchCategoriesCompetences,
  fetchCertifications,
  fetchCentresInteret,
  fetchExperiences,
  fetchLangues,
  fetchLiensSociaux,
  fetchMaintenance,
  fetchProfil,
  fetchProjetsPublies,
  fetchSections,
  fetchSeo,
  type ProjetRow,
  type SectionRow,
} from "@/lib/data/content";

// ---------------------------------------------------------------------------
// Transformation des lignes de la base vers le format attendu par les composants.
// Les composants n'ont pas changé : seule la source des données change.
// ---------------------------------------------------------------------------

import type { Locale } from "@/lib/i18n";
export type { Locale };

// Choisit la version dans la langue demandée, avec le français en secours
function pick(row: object, key: string, locale: Locale): string {
  const values = row as Record<string, string | null | undefined>;
  return (locale === "en" ? values[`${key}_en`] : null) || values[`${key}_fr`] || "";
}

function pickOptional(row: object, key: string, locale: Locale): string | undefined {
  return pick(row, key, locale) || undefined;
}

// « Aissatou FAYE » → « CV-Aissatou-FAYE.pdf » (sans accents ni caractères spéciaux)
export function cvFileName(nom: string) {
  const clean = nom
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^A-Za-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `CV-${clean || "portfolio"}.pdf`;
}

// Niveaux enregistrés dans la base ; le libellé affiché vient du dictionnaire de la langue
const LEVELS: readonly SkillLevel[] = ["avance", "intermediaire", "notions"];
const toLevel = (value: string | null): SkillLevel | undefined =>
  LEVELS.includes(value as SkillLevel) ? (value as SkillLevel) : undefined;

async function getSection(cle: string, locale: Locale) {
  const sections = await fetchSections();
  const section = sections.find((s) => s.cle === cle) as SectionRow | undefined;
  return {
    title: section ? pick(section, "titre", locale) : "",
    highlight: section ? pickOptional(section, "mot_en_valeur", locale) : undefined,
    intro: section ? pick(section, "intro", locale) : "",
  };
}

// --- Identité (en-tête, pied de page) ---------------------------------------

export async function getSiteIdentity(locale: Locale = "fr") {
  const profil = await fetchProfil();
  return { name: profil.nom, title: pick(profil, "titre", locale) };
}

// --- Sections de la page d'accueil -------------------------------------------

export async function getHeroContent(locale: Locale = "fr"): Promise<HeroProps> {
  const profil = await fetchProfil();
  return {
    name: profil.nom,
    title: pick(profil, "titre", locale),
    tagline: pick(profil, "accroche", locale),
    highlight: pickOptional(profil, "mot_en_valeur", locale),
    intro: pick(profil, "intro", locale),
    photoUrl: profil.photo_url ?? undefined,
    photoAlt: pick(profil, "photo_alt", locale),
    // Badge de disponibilité (aucun badge si la valeur est absente ou « aucun »)
    status: profil.statut && profil.statut !== "aucun" ? profil.statut : undefined,
  };
}

export async function getAboutContent(locale: Locale = "fr"): Promise<AboutProps> {
  const [section, profil, centres, langues] = await Promise.all([
    getSection("a-propos", locale),
    fetchProfil(),
    fetchCentresInteret(),
    fetchLangues(),
  ]);
  return {
    title: section.title,
    highlight: section.highlight,
    presentation: pick(profil, "presentation", locale),
    interests: centres.map((c) => ({ label: pick(c, "libelle", locale), icon: c.icone })),
    languages: langues.map((l) => ({ label: pick(l, "libelle", locale), level: pick(l, "niveau", locale) })),
  };
}

export async function getSkillsContent(locale: Locale = "fr"): Promise<SkillsProps> {
  const [section, categories] = await Promise.all([
    getSection("competences", locale),
    fetchCategoriesCompetences(),
  ]);
  return {
    title: section.title,
    highlight: section.highlight,
    intro: section.intro,
    categories: categories.map((categorie) => ({
      name: pick(categorie, "nom", locale),
      icon: categorie.icone,
      order: categorie.ordre,
      skills: categorie.competences.map((competence) => ({
        name: pick(competence, "nom", locale),
        level: toLevel(competence.niveau),
        order: competence.ordre,
      })),
    })),
  };
}

function toProjectSummary(projet: ProjetRow, locale: Locale): ProjectSummary {
  // L'étude de cas s'affiche dès qu'il y a au moins un texte, une étape ou une image
  const hasCaseStudy = Boolean(
    projet.contexte_fr || projet.role_fr || projet.resultats_fr || projet.projet_etapes.length || projet.projet_images.length,
  );
  return {
    slug: projet.slug,
    title: pick(projet, "titre", locale),
    domain: pick(projet, "domaine", locale),
    shortDescription: pick(projet, "description_courte", locale),
    tools: projet.outils,
    coverUrl: projet.image_couverture_url ?? undefined,
    coverAlt: pick(projet, "image_couverture_alt", locale),
    videoUrl: projet.video_url ?? undefined,
    demoUrl: projet.demo_url ?? undefined,
    published: projet.publie,
    featured: projet.phare,
    order: projet.ordre,
    updatedAt: projet.modifie_le,
    caseStudy: hasCaseStudy
      ? {
          context: pick(projet, "contexte", locale),
          role: pick(projet, "role", locale),
          results: pick(projet, "resultats", locale),
          steps: projet.projet_etapes.map((etape) => ({
            title: pick(etape, "titre", locale),
            description: pick(etape, "description", locale),
          })),
          gallery: projet.projet_images.map((image) => ({ url: image.url, alt: pick(image, "alt", locale) })),
        }
      : undefined,
  };
}

export async function getPublishedProjects(locale: Locale = "fr"): Promise<ProjectSummary[]> {
  const projets = await fetchProjetsPublies();
  return projets.map((projet) => toProjectSummary(projet, locale));
}

export async function getProjectsContent(locale: Locale = "fr"): Promise<ProjectsProps> {
  const [section, projects] = await Promise.all([getSection("projets", locale), getPublishedProjects(locale)]);
  return { title: section.title, highlight: section.highlight, intro: section.intro, projects };
}

export async function getExperienceContent(locale: Locale = "fr"): Promise<ExperienceProps> {
  const [section, experiences] = await Promise.all([getSection("parcours", locale), fetchExperiences()]);
  return {
    title: section.title,
    highlight: section.highlight,
    items: experiences.map((experience) => ({
      title: pick(experience, "intitule", locale),
      organization: experience.organisation,
      // La base stocke une date complète (2022-09-01) ; le composant attend « année-mois »
      startDate: experience.date_debut.slice(0, 7),
      endDate: experience.date_fin ? experience.date_fin.slice(0, 7) : undefined,
      description: pickOptional(experience, "description", locale),
      type: experience.type,
      order: experience.ordre,
    })),
  };
}

export async function getContactContent(locale: Locale = "fr"): Promise<ContactProps> {
  const [section, profil, liens] = await Promise.all([
    getSection("contact", locale),
    fetchProfil(),
    fetchLiensSociaux(),
  ]);
  return {
    title: section.title,
    highlight: section.highlight,
    intro: section.intro,
    email: profil.email,
    whatsapp: profil.whatsapp,
    // Le CV s'ouvre dans un nouvel onglet (lecture), le visiteur le télécharge depuis le lecteur PDF.
    // Masqué si l'administratrice l'a désactivé (cv_actif = false) ; le fichier, lui, est conservé.
    cvUrl: profil.cv_url && profil.cv_actif !== false ? profil.cv_url : undefined,
    socials: liens.map((lien) => ({ label: lien.reseau, url: lien.url, icon: lien.icone })),
  };
}

export async function getSocialLinks() {
  const liens = await fetchLiensSociaux();
  return liens.map((lien) => ({ label: lien.reseau, url: lien.url, icon: lien.icone }));
}

// Section Certifications : seulement les certifications choisies dans l'Admin (liste vide = section masquée)
export async function getCertificationsContent(locale: Locale = "fr"): Promise<CertificationsProps> {
  const [section, certifications] = await Promise.all([getSection("certifications", locale), fetchCertifications()]);
  return {
    title: section.title,
    highlight: section.highlight,
    intro: section.intro,
    items: certifications.map((item) => ({
      id: item.id,
      title: pick(item, "titre", locale),
      issuer: item.organisme,
      date: item.date_obtention,
      verifyUrl: item.lien_verification ?? undefined,
      // Lien vers la route qui vérifie les droits et délivre un lien temporaire
      certificateUrl: item.attestation_chemin && item.attestation_publique ? `/attestations/${item.id}` : undefined,
    })),
  };
}

// Page de maintenance : null si le site est ouvert normalement
export async function getMaintenanceContent(locale: Locale = "fr") {
  const maintenance = await fetchMaintenance();
  if (!maintenance?.active) return null;
  return {
    title: pick(maintenance, "titre", locale),
    message: pick(maintenance, "message", locale),
    returnDate: maintenance.retour_prevu ?? undefined,
  };
}

export async function getSeoContent(locale: Locale = "fr") {
  const seo = await fetchSeo();
  return {
    title: pick(seo, "titre", locale),
    description: pick(seo, "description", locale),
    imageUrl: seo.image_partage_url ?? undefined,
  };
}
