import { ProjectCard } from "@/components/site/ProjectCard";
import { Reveal } from "@/components/site/Reveal";
import { Section } from "@/components/site/Section";
import { getDictionary, localePath, type Dictionary, type Locale } from "@/lib/i18n";

// Étude de cas affichée sur la page détail (CADRAGE.md, section 4)
export type CaseStudy = {
  context: string;
  role: string;
  steps: { title: string; description: string }[];
  results: string;
  gallery: { url?: string; alt: string }[];
};

// Champs prévus pour la table « projets » (REGLES_PROJET.md, section 5)
export type ProjectSummary = {
  slug: string;
  title: string;
  domain: string;
  shortDescription: string;
  tools: string[];
  coverUrl?: string;
  coverAlt: string;
  videoUrl?: string;
  demoUrl?: string;
  published: boolean;
  featured: boolean;
  order: number;
  /** Date de dernière modification (plan du site) */
  updatedAt?: string;
  caseStudy?: CaseStudy;
};

export type ProjectsProps = {
  title: string;
  /** Mot du titre affiché en italique, couleur d'accent */
  highlight?: string;
  intro: string;
  projects: ProjectSummary[];
};

function renderTitle(title: string, highlight?: string) {
  if (!highlight || !title.includes(highlight)) return title;
  const [before, ...rest] = title.split(highlight);
  return (
    <>
      {before}
      <em className="text-highlight">{highlight}</em>
      {rest.join(highlight)}
    </>
  );
}

// Lien externe de la carte : la vidéo en priorité, sinon la démo en ligne
function externalLink(project: ProjectSummary, dict: Dictionary) {
  if (project.videoUrl) return { externalUrl: project.videoUrl, externalLabel: dict.projects.watchVideo };
  if (project.demoUrl) return { externalUrl: project.demoUrl, externalLabel: dict.projects.viewOnline };
  return {};
}

// Section Projets : projets phares en grand format, puis « Autres projets » en version compacte.
export function Projects({ title, highlight, intro, projects, locale }: ProjectsProps & { locale: Locale }) {
  const dict = getDictionary(locale);
  // Règle du brief : un projet masqué n'apparaît JAMAIS sur le site public
  const visible = projects.filter((project) => project.published).sort((a, b) => a.order - b.order);
  const featured = visible.filter((project) => project.featured);
  const others = visible.filter((project) => !project.featured);

  return (
    <Section id="projets">
      <Reveal>
        <h2 className="mb-4">{renderTitle(title, highlight)}</h2>
        <p className="mb-10 max-w-prose text-muted-foreground">{intro}</p>
      </Reveal>

      {featured.length > 0 && (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((project, index) => (
            <Reveal key={project.slug} delay={(index % 3) * 80}>
              <ProjectCard
                title={project.title}
                domain={project.domain}
                description={project.shortDescription}
                tools={project.tools}
                href={localePath(locale, `/projets/${project.slug}`)}
                imageUrl={project.coverUrl}
                imageAlt={project.coverAlt}
                featured
                locale={locale}
                {...externalLink(project, dict)}
              />
            </Reveal>
          ))}
        </div>
      )}

      {others.length > 0 && (
        <>
          <Reveal>
            <h3 className="mt-16 mb-6">{dict.projects.otherProjects}</h3>
          </Reveal>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {others.map((project, index) => (
              <Reveal key={project.slug} delay={(index % 4) * 60}>
                <ProjectCard
                  title={project.title}
                  domain={project.domain}
                  description={project.shortDescription}
                  tools={project.tools}
                  href={localePath(locale, `/projets/${project.slug}`)}
                  imageUrl={project.coverUrl}
                  imageAlt={project.coverAlt}
                  compact
                  locale={locale}
                  {...externalLink(project, dict)}
                />
              </Reveal>
            ))}
          </div>
        </>
      )}
    </Section>
  );
}
