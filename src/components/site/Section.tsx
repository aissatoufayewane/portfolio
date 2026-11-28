import { cn } from "@/lib/utils";

type SectionProps = {
  id?: string;
  className?: string;
  children: React.ReactNode;
};

// Conteneur commun à toutes les sections (REGLES_DESIGN.md, section 4) :
// largeur max 1200 px, marges 16/32/48 px, espace vertical 64 px (mobile) / 96 px (ordinateur).
// scroll-mt évite que l'en-tête fixe cache le titre quand on clique sur un lien d'ancrage.
export function Section({ id, className, children }: SectionProps) {
  return (
    <section id={id} className={cn("scroll-mt-20 py-16 lg:scroll-mt-24 lg:py-24", className)}>
      <Container>{children}</Container>
    </section>
  );
}

export function Container({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <div className={cn("mx-auto w-full max-w-[1200px] px-4 sm:px-8 lg:px-12", className)}>
      {children}
    </div>
  );
}
