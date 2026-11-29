import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ExternalLink, Star } from "lucide-react";
import { getDictionary, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export type ProjectCardProps = {
  title: string;
  domain: string;
  description: string;
  tools: string[];
  href: string;
  imageUrl?: string;
  imageAlt: string;
  externalUrl?: string;
  externalLabel?: string;
  /** Affiche le badge « Projet phare » */
  featured?: boolean;
  /** Version plus petite, pour la liste « Autres projets » */
  compact?: boolean;
  locale: Locale;
};

// Carte projet (REGLES_DESIGN.md, section 5) :
// image → badge domaine → titre → description courte → outils → liens.
export function ProjectCard({
  title,
  domain,
  description,
  tools,
  href,
  imageUrl,
  imageAlt,
  externalUrl,
  externalLabel,
  featured = false,
  compact = false,
  locale,
}: ProjectCardProps) {
  const dict = getDictionary(locale);
  // Hiérarchie des titres : h3 pour les projets phares, h4 sous le sous-titre « Autres projets »
  const Heading = compact ? "h4" : "h3";

  return (
    // « relative » : sert de repère au lien étiré qui couvre toute la carte (voir plus bas)
    <article className="group relative flex h-full cursor-pointer flex-col overflow-hidden rounded-xl border bg-card text-card-foreground transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-primary/5">
      <div className={cn("relative overflow-hidden bg-secondary", compact ? "aspect-[16/9]" : "aspect-[4/3]")}>
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={imageAlt}
            fill
            sizes={
              compact
                ? "(min-width: 1024px) 280px, (min-width: 640px) 50vw, 100vw"
                : "(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw"
            }
            className="object-cover"
          />
        ) : (
          <span className="sr-only">{imageAlt}</span>
        )}
        {featured && (
          <span className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-card/90 px-3 py-1 text-xs font-medium text-highlight">
            <Star className="size-3.5" aria-hidden="true" />
            {dict.projects.featured}
          </span>
        )}
      </div>

      <div className={cn("flex flex-1 flex-col", compact ? "p-5" : "p-6")}>
        <span className="mb-3 self-start rounded-full bg-secondary px-3 py-1 text-sm text-secondary-foreground">
          {domain}
        </span>
        <Heading
          className={cn(
            "mb-2 font-heading font-medium leading-[1.2]",
            compact ? "text-[1.125rem] lg:text-[1.25rem]" : "text-[1.25rem] lg:text-[1.5rem]",
          )}
        >
          {title}
        </Heading>
        <p className={cn("mb-4 text-sm text-muted-foreground", compact ? "line-clamp-2" : "lg:text-base")}>
          {description}
        </p>

        <ul className="mb-6 flex flex-wrap gap-2" aria-label={dict.projects.tools}>
          {tools.map((tool) => (
            <li key={tool} className="rounded-full border px-3 py-1 text-sm text-muted-foreground">
              {tool}
            </li>
          ))}
        </ul>

        <div className="mt-auto flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-medium">
          {/* Lien « étiré » : son pseudo-élément ::after couvre toute la carte,
              donc un clic n'importe où sur la carte ouvre l'étude de cas.
              Un seul vrai lien = une seule annonce pour les lecteurs d'écran. */}
          <Link
            href={href}
            className="inline-flex items-center gap-1 group-hover:underline after:absolute after:inset-0 after:rounded-xl after:content-[''] focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-ring focus-visible:after:ring-offset-2 focus-visible:after:ring-offset-background"
          >
            {dict.projects.caseStudy}
            <span className="sr-only"> : {title}</span>
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
          {externalUrl && (
            // « relative z-10 » : ce lien passe au-dessus du lien étiré et reste cliquable seul
            <a
              href={externalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="relative z-10 inline-flex items-center gap-1 hover:underline"
            >
              {externalLabel ?? dict.projects.viewOnline}
              <span className="sr-only"> {dict.common.newTab}</span>
              <ExternalLink className="size-4" aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
