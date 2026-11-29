import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Container } from "@/components/site/Section";
import { buttonVariants } from "@/components/ui/button";
import { getDictionary, localePath, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

// Page 404 personnalisée (projet masqué ou inexistant, notFound()).
// Affichée dans la mise en page du site : l'en-tête et le pied de page restent visibles.
export function NotFoundView({ locale }: { locale: Locale }) {
  const t = getDictionary(locale).notFound;
  const home = localePath(locale, "/");
  return (
    <div className="flex flex-1 items-center">
      <Container className="py-20 text-center lg:py-32">
        <p className="mb-4 font-heading text-6xl text-highlight lg:text-8xl" aria-hidden="true">
          404
        </p>
        <h1 className="mx-auto mb-6 max-w-[18ch]">
          {t.headingBefore}
          <em className="text-highlight">{t.headingHighlight}</em>
        </h1>
        <p className="mx-auto mb-10 max-w-prose text-muted-foreground">{t.text}</p>
        <div className="flex flex-wrap justify-center gap-4">
          <Link href={home} className={cn(buttonVariants(), "no-underline")}>
            <ArrowLeft data-icon="inline-start" aria-hidden="true" />
            {t.home}
          </Link>
          <Link href={`${home}#projets`} className={cn(buttonVariants({ variant: "outline" }), "no-underline")}>
            {t.projects}
          </Link>
        </div>
      </Container>
    </div>
  );
}
