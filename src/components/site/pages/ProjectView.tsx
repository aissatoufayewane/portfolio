import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ChevronRight, ExternalLink } from "lucide-react";
import { Reveal } from "@/components/site/Reveal";
import { Container } from "@/components/site/Section";
import { buttonVariants } from "@/components/ui/button";
import { getDictionary, localePath, type Locale } from "@/lib/i18n";
import { getAdjacentProjects, getPublishedProjectBySlug, getPublishedProjects, getYouTubeId } from "@/lib/projects";
import { languageAlternates } from "@/lib/seo";
import { cn } from "@/lib/utils";

// Les pages des projets publiés sont générées à l'avance, au moment de la construction du site
export async function projectStaticParams() {
  const projects = await getPublishedProjects();
  return projects.map((project) => ({ slug: project.slug }));
}

// Titre, description, adresse officielle et image de partage, propres à chaque projet et à chaque langue
export async function projectMetadata(slug: string, locale: Locale): Promise<Metadata> {
  const project = await getPublishedProjectBySlug(slug, locale);
  const dict = getDictionary(locale);
  if (!project) return { title: dict.project.notFoundTitle };
  const path = `/projets/${project.slug}`;
  return {
    title: project.title, // complété par le modèle « %s · nom » défini dans la mise en page
    description: project.shortDescription,
    // Adresse officielle de la page (évite que Google la compte en double) + versions FR / EN
    alternates: { canonical: localePath(locale, path), languages: languageAlternates(path) },
    // Partage : l'image de couverture du projet remplace l'image générale du site
    openGraph: {
      title: project.title,
      description: project.shortDescription,
      type: "article",
      locale: dict.meta.ogLocale,
      url: localePath(locale, path),
      ...(project.coverUrl ? { images: [{ url: project.coverUrl, alt: project.coverAlt }] } : {}),
    },
  };
}

// Emplacement d'image tant que la vraie image n'est pas envoyée depuis l'Admin
function ImageSlot({ url, alt, className, sizes }: { url?: string; alt: string; className?: string; sizes: string }) {
  return (
    <div className={cn("relative overflow-hidden rounded-xl bg-secondary", className)}>
      {url ? (
        <Image src={url} alt={alt} fill sizes={sizes} className="object-cover" />
      ) : (
        <div role="img" aria-label={alt} className="h-full w-full" />
      )}
    </div>
  );
}

function SectionBlock({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Reveal>
      <section className="border-t py-10 lg:grid lg:grid-cols-[1fr_2fr] lg:gap-12 lg:py-14">
        <h2 className="mb-4 text-[1.5rem] lg:mb-0 lg:text-[2rem]">{title}</h2>
        <div className="max-w-prose text-muted-foreground">{children}</div>
      </section>
    </Reveal>
  );
}

// Page détail d'un projet : l'étude de cas (CADRAGE.md, section 4), dans la langue de la page
export async function ProjectView({ slug, locale }: { slug: string; locale: Locale }) {
  const project = await getPublishedProjectBySlug(slug, locale);

  // Slug inconnu OU projet masqué → page 404 (un projet masqué n'est jamais accessible)
  if (!project) notFound();

  const dict = getDictionary(locale);
  const t = dict.project;
  const home = localePath(locale, "/");
  const { previous, next } = await getAdjacentProjects(slug, locale);
  const caseStudy = project.caseStudy;
  const youtubeId = getYouTubeId(project.videoUrl);

  return (
    <article>
      {/* En-tête de l'étude de cas */}
      <header className="pt-8 pb-10 lg:pt-12 lg:pb-14">
        <Container>
          <nav aria-label={t.breadcrumb} className="mb-8 text-sm">
            <ol className="flex flex-wrap items-center gap-1 text-muted-foreground">
              <li>
                <Link href={home} className="text-muted-foreground no-underline hover:text-highlight">
                  {t.home}
                </Link>
              </li>
              <li aria-hidden="true">
                <ChevronRight className="size-4" />
              </li>
              <li>
                <Link href={`${home}#projets`} className="text-muted-foreground no-underline hover:text-highlight">
                  {t.projects}
                </Link>
              </li>
              <li aria-hidden="true">
                <ChevronRight className="size-4" />
              </li>
              <li aria-current="page" className="text-foreground">
                {project.title}
              </li>
            </ol>
          </nav>

          <Reveal>
            <span className="mb-4 inline-block rounded-full bg-secondary px-3 py-1 text-sm text-secondary-foreground">
              {project.domain}
            </span>
            <h1 className="mb-4 max-w-[20ch]">{project.title}</h1>
            <p className="mb-6 max-w-prose text-muted-foreground lg:text-xl">{project.shortDescription}</p>
            <ul className="mb-8 flex flex-wrap gap-2" aria-label={dict.projects.tools}>
              {project.tools.map((tool) => (
                <li key={tool} className="rounded-full border px-3 py-1 text-sm text-muted-foreground">
                  {tool}
                </li>
              ))}
            </ul>
            {(project.videoUrl || project.demoUrl) && (
              <div className="flex flex-wrap gap-4">
                {project.videoUrl && (
                  <a
                    href={project.videoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cn(buttonVariants(), "no-underline")}
                  >
                    {dict.projects.watchVideo}
                    <ExternalLink data-icon="inline-end" aria-hidden="true" />
                    <span className="sr-only">{dict.common.newTab}</span>
                  </a>
                )}
                {project.demoUrl && (
                  <a
                    href={project.demoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cn(buttonVariants({ variant: project.videoUrl ? "outline" : "default" }), "no-underline")}
                  >
                    {dict.projects.viewOnline}
                    <ExternalLink data-icon="inline-end" aria-hidden="true" />
                    <span className="sr-only">{dict.common.newTab}</span>
                  </a>
                )}
              </div>
            )}
          </Reveal>
        </Container>
      </header>

      <Container>
        {/* Image principale 16:9 (REGLES_DESIGN.md, section 6) */}
        <Reveal>
          <ImageSlot
            url={project.coverUrl}
            alt={project.coverAlt}
            sizes="(min-width: 1280px) 1104px, 100vw"
            className="mb-12 aspect-video lg:mb-16"
          />
        </Reveal>

        {/* Chaque bloc ne s'affiche que s'il a un contenu (rempli depuis l'Admin) */}
        {caseStudy ? (
          <>
            {caseStudy.context && (
              <SectionBlock title={t.context}>
                <p>{caseStudy.context}</p>
              </SectionBlock>
            )}

            {caseStudy.role && (
              <SectionBlock title={t.role}>
                <p>{caseStudy.role}</p>
              </SectionBlock>
            )}

            {caseStudy.steps.length > 0 && (
              <SectionBlock title={t.steps}>
                <ol className="space-y-6">
                  {caseStudy.steps.map((step, index) => (
                    <li key={step.title} className="flex gap-4">
                      <span
                        aria-hidden="true"
                        className="flex size-11 shrink-0 items-center justify-center rounded-full bg-secondary font-heading text-highlight"
                      >
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <div>
                        <p className="font-medium text-foreground">{step.title}</p>
                        <p className="text-sm lg:text-base">{step.description}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </SectionBlock>
            )}

            {caseStudy.results && (
              <SectionBlock title={t.results}>
                <p>{caseStudy.results}</p>
              </SectionBlock>
            )}
          </>
        ) : (
          <p className="border-t py-10 text-muted-foreground">{t.comingSoon}</p>
        )}

        {/* Vidéo intégrée (youtube-nocookie : pas de cookie de suivi avant la lecture) */}
        {youtubeId && (
          <Reveal>
            <section className="border-t py-10 lg:py-14">
              <h2 className="mb-6 text-[1.5rem] lg:text-[2rem]">{t.video}</h2>
              <div className="relative aspect-video overflow-hidden rounded-xl bg-secondary">
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${youtubeId}`}
                  title={`${t.videoTitle} ${project.title}`}
                  loading="lazy"
                  allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="absolute inset-0 h-full w-full"
                />
              </div>
            </section>
          </Reveal>
        )}

        {/* Galerie */}
        {caseStudy && caseStudy.gallery.length > 0 && (
          <section className="border-t py-10 lg:py-14">
            <Reveal>
              <h2 className="mb-6 text-[1.5rem] lg:text-[2rem]">{t.gallery}</h2>
            </Reveal>
            <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {caseStudy.gallery.map((image, index) => (
                <li key={image.alt}>
                  <Reveal delay={(index % 3) * 80}>
                    <ImageSlot
                      url={image.url}
                      alt={image.alt}
                      sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw"
                      className="aspect-[4/3]"
                    />
                  </Reveal>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Navigation entre les projets */}
        <nav aria-label={t.navigation} className="border-t py-10 lg:py-14">
          <div className="grid gap-4 sm:grid-cols-2">
            {previous ? (
              <Link
                href={localePath(locale, `/projets/${previous.slug}`)}
                className="group flex flex-col rounded-xl border bg-card p-5 text-card-foreground no-underline transition-colors duration-200 hover:border-highlight/50"
              >
                <span className="mb-1 flex items-center gap-1 text-sm text-muted-foreground">
                  <ArrowLeft className="size-4" aria-hidden="true" />
                  {t.previous}
                </span>
                <span className="font-heading text-xl">{previous.title}</span>
              </Link>
            ) : (
              <span />
            )}
            {next && (
              <Link
                href={localePath(locale, `/projets/${next.slug}`)}
                className="group flex flex-col rounded-xl border bg-card p-5 text-right text-card-foreground no-underline transition-colors duration-200 hover:border-highlight/50"
              >
                <span className="mb-1 flex items-center justify-end gap-1 text-sm text-muted-foreground">
                  {t.next}
                  <ArrowRight className="size-4" aria-hidden="true" />
                </span>
                <span className="font-heading text-xl">{next.title}</span>
              </Link>
            )}
          </div>
          <div className="mt-8 text-center">
            <Link href={`${home}#projets`} className={cn(buttonVariants({ variant: "outline" }), "no-underline")}>
              <ArrowLeft data-icon="inline-start" aria-hidden="true" />
              {t.back}
            </Link>
          </div>
        </nav>
      </Container>
    </article>
  );
}
