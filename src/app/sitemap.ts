import type { MetadataRoute } from "next";
import { getPublishedProjects } from "@/lib/projects";
import { getSiteUrl } from "@/lib/site-url";

// Plan du site (/sitemap.xml) : la liste des pages que Google peut trouver.
// Seuls les projets publiés y figurent : un projet masqué n'apparaît jamais.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const projects = await getPublishedProjects();
  const lastProjectUpdate = projects.map((project) => project.updatedAt).sort().at(-1);

  return [
    {
      url: siteUrl,
      ...(lastProjectUpdate ? { lastModified: lastProjectUpdate } : {}),
      changeFrequency: "monthly",
      priority: 1,
    },
    ...projects.map((project) => ({
      url: `${siteUrl}/projets/${project.slug}`,
      lastModified: project.updatedAt,
      changeFrequency: "yearly" as const,
      priority: 0.8,
    })),
  ];
}
