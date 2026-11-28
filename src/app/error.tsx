"use client";

import { RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";

// Page d'erreur : affichée si le contenu ne peut pas être chargé (ex. : base injoignable).
// Aucun détail technique n'est montré au visiteur (REGLES_PROJET.md, section 4).
// retry() relance le chargement du contenu (API stable depuis Next.js 16.3)
export default function ErrorPage({ retry }: { error: Error; retry: () => void }) {
  return (
    <main id="contenu" className="flex flex-1 items-center">
      <div className="mx-auto w-full max-w-[1200px] px-4 py-24 text-center sm:px-8 lg:px-12">
        <h1 className="mx-auto mb-6 max-w-[18ch]">
          Un petit <em className="text-highlight">contretemps</em>
        </h1>
        <p className="mx-auto mb-10 max-w-prose text-muted-foreground">
          Le contenu est momentanément indisponible. Réessayez dans quelques instants.
        </p>
        <Button onClick={() => retry()}>
          <RotateCw data-icon="inline-start" aria-hidden="true" />
          Réessayer
        </Button>
      </div>
    </main>
  );
}
