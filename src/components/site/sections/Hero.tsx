import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Container } from "@/components/site/Section";
import { getDictionary, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export type HeroProps = {
  name: string;
  title: string;
  tagline: string;
  /** Mot de l'accroche affiché en italique, couleur d'accent */
  highlight?: string;
  intro: string;
  photoUrl?: string;
  photoAlt: string;
};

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

// Section Hero : tout le contenu arrive par les props,
// pour être branché sur la table « profil » à l'étape 9.
export function Hero({ name, title, tagline, highlight, intro, photoUrl, photoAlt, locale }: HeroProps & { locale: Locale }) {
  const dict = getDictionary(locale);
  return (
    <section id="accueil" className="scroll-mt-20 py-8 lg:scroll-mt-24 lg:py-24">
      <Container className="grid items-center gap-8 lg:grid-cols-[1.25fr_0.75fr] lg:gap-16">
        {/* Texte : sous la photo sur mobile, à gauche sur ordinateur */}
        <div className="order-2 animate-in fade-in slide-in-from-bottom-2 duration-300 lg:order-1">
          <p className="mb-4 text-[0.8125rem] font-medium tracking-[0.12em] text-highlight uppercase">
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

        {/* Photo en arche (REGLES_DESIGN.md, section 6) */}
        <div className="order-1 mx-auto w-full max-w-[180px] animate-in fade-in duration-300 sm:max-w-[320px] lg:order-2 lg:max-w-[400px]">
          <div className="relative aspect-[4/5] overflow-hidden rounded-t-full rounded-b-2xl bg-secondary">
            {photoUrl ? (
              <Image
                src={photoUrl}
                alt={photoAlt}
                fill
                preload
                sizes="(min-width: 1024px) 400px, (min-width: 640px) 320px, 180px"
                className="object-cover"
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
        </div>
      </Container>
    </section>
  );
}
