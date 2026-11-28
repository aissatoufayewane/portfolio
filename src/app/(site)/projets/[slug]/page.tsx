import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ChevronRight, ExternalLink } from "lucide-react";
import { Reveal } from "@/components/site/Reveal";
import { Container } from "@/components/site/Section";
import { buttonVariants } from "@/components/ui/button";
import {
  getAdjacentProjects,
  getPublishedProjectBySlug,
  getPublishedProjects,
  getYouTubeId,
} from "@/lib/projects";
import { cn } from "@/lib/utils";

// On vérifie le projet AVANT d'envoyer la page, pour renvoyer un vrai code 404
// si le projet est inconnu ou masqué. Cette page peut donc attendre un court instant
// lors de la navigation (option officielle de Next.js 16 pour ce cas).
export const instant = false;
// Note : en production, la toute première visite d'une adresse inconnue peut renvoyer un code 200
// avec la page 404 et la balise « noindex » (fonctionnement documenté de Next.js 16 avec Cache Components).
// Le contenu d'un projet masqué n'est jamais envoyé.

// Les pages des projets publiés sont générées à l'avance, au moment de la construction du site
export async function generateStaticParams() {
  const projects = await getPublishedProjects();
  return projects.map((project) => ({ slug: project.slug }));
}

// Titre et description de l'onglet, propres à chaque projet
export async function generateMetadata({ params }: PageProps<"/projets/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const project = await getPublishedProjectBySlug(slug);
  if (!project) return { title: "Page introuvable" };
  const path = `/projets/${project.slug}`;
  return {
    title: project.title, // complété par le modèle « %s · nom » défini dans layout.tsx
    description: project.shortDescription,
    // Adresse officielle de la page (évite que Google la compte en double)
    alternates: { canonical: path },
    // Partage : l'image de couverture du projet remplace l'image générale du site
    openGraph: {
      title: project.title,
      description: project.shortDescription,
      type: "article",
      locale: "fr_FR",
      url: path,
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

// Page détail d'un projet : l'étude de cas (CADRAGE.md, section 4)
export default async function ProjectPage({ params }: PageProps<"/projets/[slug]">) {
  const { slug } = await params;
  const project = await getPublishedProjectBySlug(slug);

  // Slug inconnu OU projet masqué → page 404 (un projet masqué n'est jamais accessible)
  if (!project) notFound();

  const { previous, next } = await getAdjacentProjects(slug);
  const caseStudy = project.caseStudy;
  const youtubeId = getYouTubeId(project.videoUrl);

  return (
    <article>
      {/* En-tête de l'étude de cas */}
      <header className="pt-8 pb-10 lg:pt-12 lg:pb-14">
        <Container>
          <nav aria-label="Fil d'Ariane" className="mb-8 text-sm">
            <ol className="flex flex-wrap items-center gap-1 text-muted-foreground">
              <li>
                <Link href="/" className="text-muted-foreground no-underline hover:text-highlight">
                  Accueil
                </Link>
              </li>
              <li aria-hidden="true">
                <ChevronRight className="size-4" />
              </li>
              <li>
                <Link href="/#projets" className="text-muted-foreground no-underline hover:text-highlight">
                  Projets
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
            <ul className="mb-8 flex flex-wrap gap-2" aria-label="Outils utilisés">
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
                    Voir la vidéo
                    <ExternalLink data-icon="inline-end" aria-hidden="true" />
                    <span className="sr-only">(s&apos;ouvre dans un nouvel onglet)</span>
                  </a>
                )}
                {project.demoUrl && (
                  <a
                    href={project.demoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cn(buttonVariants({ variant: project.videoUrl ? "outline" : "default" }), "no-underline")}
                  >
                    Voir en ligne
                    <ExternalLink data-icon="inline-end" aria-hidden="true" />
                    <span className="sr-only">(s&apos;ouvre dans un nouvel onglet)</span>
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
              <SectionBlock title="Contexte et objectif">
                <p>{caseStudy.context}</p>
              </SectionBlock>
            )}

            {caseStudy.role && (
              <SectionBlock title="Mon rôle">
                <p>{caseStudy.role}</p>
              </SectionBlock>
            )}

            {caseStudy.steps.length > 0 && (
            <SectionBlock title="Démarche">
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
              <SectionBlock title="Livrables et résultats">
                <p>{caseStudy.results}</p>
              </SectionBlock>
            )}
          </>
        ) : (
          <p className="border-t py-10 text-muted-foreground">L&apos;étude de cas détaillée arrive bientôt.</p>
        )}

        {/* Vidéo intégrée (youtube-nocookie : pas de cookie de suivi avant la lecture) */}
        {youtubeId && (
          <Reveal>
            <section className="border-t py-10 lg:py-14">
              <h2 className="mb-6 text-[1.5rem] lg:text-[2rem]">Vidéo</h2>
              <div className="relative aspect-video overflow-hidden rounded-xl bg-secondary">
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${youtubeId}`}
                  title={`Vidéo du projet ${project.title}`}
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
              <h2 className="mb-6 text-[1.5rem] lg:text-[2rem]">Galerie</h2>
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
        <nav aria-label="Navigation entre les projets" className="border-t py-10 lg:py-14">
          <div className="grid gap-4 sm:grid-cols-2">
            {previous ? (
              <Link
                href={`/projets/${previous.slug}`}
                className="group flex flex-col rounded-xl border bg-card p-5 text-card-foreground no-underline transition-colors duration-200 hover:border-highlight/50"
              >
                <span className="mb-1 flex items-center gap-1 text-sm text-muted-foreground">
                  <ArrowLeft className="size-4" aria-hidden="true" />
                  Projet précédent
                </span>
                <span className="font-heading text-xl">{previous.title}</span>
              </Link>
            ) : (
              <span />
            )}
            {next && (
              <Link
                href={`/projets/${next.slug}`}
                className="group flex flex-col rounded-xl border bg-card p-5 text-right text-card-foreground no-underline transition-colors duration-200 hover:border-highlight/50"
              >
                <span className="mb-1 flex items-center justify-end gap-1 text-sm text-muted-foreground">
                  Projet suivant
                  <ArrowRight className="size-4" aria-hidden="true" />
                </span>
                <span className="font-heading text-xl">{next.title}</span>
              </Link>
            )}
          </div>
          <div className="mt-8 text-center">
            <Link href="/#projets" className={cn(buttonVariants({ variant: "outline" }), "no-underline")}>
              <ArrowLeft data-icon="inline-start" aria-hidden="true" />
              Retour aux projets
            </Link>
          </div>
        </nav>
      </Container>
    </article>
  );
}
