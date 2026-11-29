import type { Metadata } from "next";
import Link from "next/link";
import { RootDocument } from "@/components/RootDocument";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Page introuvable · Page not found",
};

// 404 pour toute adresse qui ne correspond à aucune page (ex. : /blog, /de, /en/blog).
// Le site a trois mises en page racines (français, anglais, Admin) : cette page globale,
// prévue par Next.js pour ce cas, s'affiche en dehors d'elles, en français et en anglais.
export default function GlobalNotFound() {
  return (
    <RootDocument lang="fr">
      <main id="contenu" className="flex flex-1 items-center">
        <div className="mx-auto w-full max-w-[1200px] px-4 py-20 text-center sm:px-8 lg:px-12 lg:py-32">
          <p className="mb-4 font-heading text-6xl text-highlight lg:text-8xl" aria-hidden="true">
            404
          </p>
          <h1 className="mx-auto mb-4 max-w-[18ch]">
            Cette page s&apos;est <em className="text-highlight">égarée</em>
          </h1>
          <p className="mx-auto mb-2 max-w-prose text-muted-foreground">
            La page que vous cherchez n&apos;existe pas ou a été déplacée.
          </p>
          <p lang="en" className="mx-auto mb-10 max-w-prose text-muted-foreground">
            This page has wandered off: it does not exist or has been moved.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link href="/" className={cn(buttonVariants(), "no-underline")}>
              Retour à l&apos;accueil
            </Link>
            <Link href="/en" lang="en" className={cn(buttonVariants({ variant: "outline" }), "no-underline")}>
              Back to home (English)
            </Link>
          </div>
        </div>
      </main>
    </RootDocument>
  );
}
