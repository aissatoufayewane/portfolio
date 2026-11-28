import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { Container } from "@/components/site/Section";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Page introuvable · Aissatou FAYE",
};

// Page 404 personnalisée : affichée pour toute adresse inconnue,
// et pour un projet masqué ou inexistant (notFound()).
// Elle garde l'en-tête et le pied de page pour que le visiteur ne se sente pas perdu.
export default function NotFound() {
  return (
    <>
      <Header />
      <main id="contenu" className="flex flex-1 items-center pt-16 lg:pt-20">
        <Container className="py-20 text-center lg:py-32">
          <p className="mb-4 font-heading text-6xl text-highlight lg:text-8xl" aria-hidden="true">
            404
          </p>
          <h1 className="mx-auto mb-6 max-w-[18ch]">
            Cette page s&apos;est <em className="text-highlight">égarée</em>
          </h1>
          <p className="mx-auto mb-10 max-w-prose text-muted-foreground">
            La page que vous cherchez n&apos;existe pas ou a été déplacée.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link href="/" className={cn(buttonVariants(), "no-underline")}>
              <ArrowLeft data-icon="inline-start" aria-hidden="true" />
              Retour à l&apos;accueil
            </Link>
            <Link href="/#projets" className={cn(buttonVariants({ variant: "outline" }), "no-underline")}>
              Voir mes projets
            </Link>
          </div>
        </Container>
      </main>
      <Footer />
    </>
  );
}
