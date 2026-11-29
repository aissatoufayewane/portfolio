import type { ProjectSummary } from "@/components/site/sections/Projects";
import { getPublishedProjects } from "@/lib/data/site";
import type { Locale } from "@/lib/i18n";

// Seuls les projets PUBLIÉS sont accessibles au public (filtrés par la RLS de Supabase)
export { getPublishedProjects };

// Renvoie un projet publié, ou undefined (slug inconnu OU projet masqué)
export async function getPublishedProjectBySlug(slug: string, locale: Locale = "fr"): Promise<ProjectSummary | undefined> {
  const projects = await getPublishedProjects(locale);
  return projects.find((project) => project.slug === slug);
}

// Projets précédent et suivant, pour la navigation en bas de la page détail
export async function getAdjacentProjects(slug: string, locale: Locale = "fr") {
  const projects = await getPublishedProjects(locale);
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
