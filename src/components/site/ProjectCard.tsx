import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ExternalLink } from "lucide-react";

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
};

// Carte projet (REGLES_DESIGN.md, section 5) :
// image 4:3 → badge domaine → titre → description courte → outils → liens.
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
}: ProjectCardProps) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border bg-card text-card-foreground transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-primary/5">
      <div className="relative aspect-[4/3] overflow-hidden bg-secondary">
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={imageAlt}
            fill
            sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw"
            className="object-cover"
          />
        ) : (
          <span className="sr-only">{imageAlt}</span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-6">
        <span className="mb-3 self-start rounded-full bg-secondary px-3 py-1 text-sm text-secondary-foreground">
          {domain}
        </span>
        <h3 className="mb-2">{title}</h3>
        <p className="mb-4 text-sm text-muted-foreground lg:text-base">{description}</p>

        <ul className="mb-6 flex flex-wrap gap-2" aria-label="Outils utilisés">
          {tools.map((tool) => (
            <li key={tool} className="rounded-full border px-3 py-1 text-sm text-muted-foreground">
              {tool}
            </li>
          ))}
        </ul>

        <div className="mt-auto flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-medium">
          <Link href={href} className="inline-flex items-center gap-1 hover:underline">
            Voir l&apos;étude de cas
            <span className="sr-only"> : {title}</span>
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
          {externalUrl && (
            <a
              href={externalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 hover:underline"
            >
              {externalLabel ?? "Voir en ligne"}
              <span className="sr-only"> (s&apos;ouvre dans un nouvel onglet)</span>
              <ExternalLink className="size-4" aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
