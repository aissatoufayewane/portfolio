import type { MetadataRoute } from "next";
import { localePath } from "@/lib/i18n";
import { getPublishedProjects } from "@/lib/projects";
import { getSiteUrl } from "@/lib/site-url";

// Plan du site (/sitemap.xml) : la liste des pages que Google peut trouver, en français et en anglais.
// Seuls les projets publiés y figurent : un projet masqué n'apparaît jamais.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const projects = await getPublishedProjects();
  const lastProjectUpdate = projects.map((project) => project.updatedAt).sort().at(-1);

  // Une entrée par langue, chacune indiquant aussi l'adresse de l'autre version (hreflang)
  const entry = (path: string, extra: Omit<MetadataRoute.Sitemap[number], "url">) => {
    const languages = { fr: `${siteUrl}${localePath("fr", path)}`, en: `${siteUrl}${localePath("en", path)}` };
    return (["fr", "en"] as const).map((locale) => ({
      url: languages[locale],
      ...extra,
      alternates: { languages },
    }));
  };

  return [
    ...entry("/", {
      ...(lastProjectUpdate ? { lastModified: lastProjectUpdate } : {}),
      changeFrequency: "monthly",
      priority: 1,
    }),
    ...projects.flatMap((project) =>
      entry(`/projets/${project.slug}`, { lastModified: project.updatedAt, changeFrequency: "yearly", priority: 0.8 }),
    ),
  ];
}
