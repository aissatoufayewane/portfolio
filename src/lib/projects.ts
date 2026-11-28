import type { ProjectSummary } from "@/components/site/sections/Projects";
// PROVISOIRE : à l'étape 9, ces fonctions liront la table « projets » de Supabase
import { PROJECTS_CONTENT } from "@/lib/demo-content";

// Seuls les projets PUBLIÉS sont accessibles au public, triés par ordre d'affichage
export function getPublishedProjects(): ProjectSummary[] {
  return PROJECTS_CONTENT.projects
    .filter((project) => project.published)
    .sort((a, b) => a.order - b.order);
}

// Renvoie un projet publié, ou undefined (slug inconnu OU projet masqué)
export function getPublishedProjectBySlug(slug: string): ProjectSummary | undefined {
  return getPublishedProjects().find((project) => project.slug === slug);
}

// Projets précédent et suivant, pour la navigation en bas de la page détail
export function getAdjacentProjects(slug: string) {
  const projects = getPublishedProjects();
  const index = projects.findIndex((project) => project.slug === slug);
  return {
    previous: index > 0 ? projects[index - 1] : undefined,
    next: index >= 0 && index < projects.length - 1 ? projects[index + 1] : undefined,
  };
}

// Extrait l'identifiant d'une vidéo YouTube (youtube.com/watch?v=… ou youtu.be/…)
export function getYouTubeId(url?: string): string | undefined {
  if (!url) return undefined;
  try {
    const parsed = new URL(url);
    if (parsed.hostname === "youtu.be") return parsed.pathname.slice(1) || undefined;
    if (parsed.hostname.endsWith("youtube.com")) return parsed.searchParams.get("v") ?? undefined;
  } catch {
    // Adresse invalide : pas de vidéo intégrée
  }
  return undefined;
}
