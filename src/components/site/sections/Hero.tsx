import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Container } from "@/components/site/Section";
import { getDictionary, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import type { Statut } from "@/lib/validations/profil-statut";

export type HeroProps = {
  name: string;
  title: string;
  tagline: string;
  /** Mot de l'accroche affiché en italique, couleur d'accent */
  highlight?: string;
  intro: string;
  photoUrl?: string;
  photoAlt: string;
  /** Badge de disponibilité choisi dans l'Admin (aucun badge si absent) */
  status?: Exclude<Statut, "aucun">;
};

// Pastille de disponibilité : point vert si disponible, neutre si en poste ou en stage
function StatusBadge({ status, label }: { status: Exclude<Statut, "aucun">; label: string }) {
  const available = status === "disponible" || status === "freelance";
  return (
    <span className="inline-flex items-center gap-2 rounded-full border bg-card/80 px-3 py-1 text-xs font-medium text-foreground">
      <span aria-hidden="true" className={cn("size-2 rounded-full", available ? "bg-success" : "bg-muted-foreground")} />
      {label}
    </span>
  );
}

// Découpe l'accroche pour mettre le mot choisi en valeur
function renderTagline(tagline: string, highlight?: string) {
  if (!highlight || !tagline.includes(highlight)) return tagline;
  const [before, ...rest] = tagline.split(highlight);
  return (
    <>
      {before}
      <em className="text-highlight">{highlight}</em>
      {rest.join(highlight)}
    </>
  );
}

function getInitials(name: string) {
  return name
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

// Section Hero : tout le contenu arrive par les props (table « profil »).
// Mobile et tablette (< 1024 px) : photo à droite fondue dans le fond, « PORTFOLIO » en filigrane,
// présentation posée à gauche sur le fondu. Ordinateur : texte à gauche, photo en arche à droite.
export function Hero({ name, title, tagline, highlight, intro, photoUrl, photoAlt, status, locale }: HeroProps & { locale: Locale }) {
  const dict = getDictionary(locale);
  const statusLabel = status ? dict.hero.status[status] : undefined;
  return (
    <section id="accueil" className="scroll-mt-20 overflow-hidden pt-0 pb-8 lg:scroll-mt-24 lg:py-24">
      <Container className="grid items-center gap-6 lg:grid-cols-[1.25fr_0.75fr] lg:gap-16">
        {/* Texte : remonté sur le bas (fondu) de la zone photo sur mobile, à gauche sur ordinateur */}
        <div className="relative z-10 order-2 -mt-[29vw] animate-in fade-in slide-in-from-bottom-2 duration-300 sm:-mt-28 lg:order-1 lg:mt-0">
          {/* Badge de disponibilité (ordinateur ; sur mobile, il est posé sur la photo) */}
          {status && statusLabel && (
            <div className="mb-5 hidden lg:block">
              <StatusBadge status={status} label={statusLabel} />
            </div>
          )}
          {/* Sur mobile, le titre professionnel est déjà affiché sur la photo */}
          <p className="mb-4 hidden text-[0.8125rem] font-medium tracking-[0.12em] text-highlight uppercase lg:block">
            {title}
          </p>
          <h1 className="mb-6 max-w-[22ch]">{renderTagline(tagline, highlight)}</h1>
          <p className="mb-8 max-w-prose text-muted-foreground">{intro}</p>
          <div className="flex flex-wrap gap-4">
            {/* De vrais liens <a> avec l'apparence des boutons : ils mènent à une autre zone de la page */}
            <a href="#projets" className={cn(buttonVariants(), "no-underline")}>
              {dict.hero.seeProjects}
              <ArrowRight data-icon="inline-end" aria-hidden="true" />
            </a>
            <a href="#contact" className={cn(buttonVariants({ variant: "outline" }), "no-underline")}>
              {dict.hero.contactMe}
            </a>
          </div>
        </div>

        {/* Zone photo (REGLES_DESIGN.md, section 6) : fondu sur mobile, arche sur ordinateur */}
        <div className="relative order-1 h-[min(100vw,30rem)] animate-in fade-in duration-300 lg:order-2 lg:mx-auto lg:h-auto lg:w-full lg:max-w-[400px]">
          {/* Filigrane décoratif au-dessus de la photo, sans la toucher. Ignoré par les lecteurs d'écran. */}
          <p
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 z-0 text-center font-heading text-[clamp(2.5rem,14.5vw,6rem)] leading-none tracking-[0.04em] text-primary/10 uppercase select-none lg:hidden"
          >
            Portfolio
          </p>

          {/* Photo : à droite et jusqu'au bord de l'écran sur mobile ; arche sur ordinateur */}
          {/* hero-photo-fade (globals.css) : la photo s'efface elle-même vers la gauche et vers le bas (mobile) */}
          <div className="hero-photo-fade absolute top-[clamp(3.5rem,17vw,7rem)] right-[-1rem] z-[1] bottom-0 w-[68%] overflow-hidden bg-secondary sm:right-[-2rem] sm:w-[58%] lg:relative lg:inset-auto lg:aspect-[4/5] lg:w-full lg:rounded-t-full lg:rounded-b-2xl">
            {photoUrl ? (
              <Image
                src={photoUrl}
                alt={photoAlt}
                fill
                preload
                sizes="(min-width: 1024px) 400px, (min-width: 640px) 58vw, 70vw"
                className="object-cover object-top"
              />
            ) : (
              <div
                role="img"
                aria-label={photoAlt}
                className="flex h-full items-center justify-center font-heading text-6xl text-highlight lg:text-7xl"
              >
                {getInitials(name)}
              </div>
            )}
          </div>

          {/* Présentation posée sur le fondu, à hauteur du visage (mobile uniquement) */}
          <div className="absolute top-[28%] left-0 z-10 w-[58%] sm:w-[50%] lg:hidden">
            <p className="text-sm text-muted-foreground">{dict.hero.greeting}</p>
            <p className="my-1 font-heading text-[2rem] leading-[1.1] font-medium text-foreground sm:text-[2.5rem]">{name}</p>
            <p className="text-[0.75rem] font-medium tracking-[0.12em] text-highlight uppercase">{title}</p>
            {status && statusLabel && (
              <div className="mt-3">
                <StatusBadge status={status} label={statusLabel} />
              </div>
            )}
          </div>
        </div>
      </Container>
    </section>
  );
}
