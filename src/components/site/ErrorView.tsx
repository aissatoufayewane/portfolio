"use client";

import { RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";

export type ErrorTexts = { headingBefore: string; headingHighlight: string; text: string; retry: string };

// Page d'erreur : affichée si le contenu ne peut pas être chargé (ex. : base injoignable).
// Aucun détail technique n'est montré au visiteur (REGLES_PROJET.md, section 4).
// retry() relance le chargement du contenu (API stable depuis Next.js 16.3)
export function ErrorView({ texts, retry }: { texts: ErrorTexts; retry: () => void }) {
  return (
    <div className="flex flex-1 items-center">
      <div className="mx-auto w-full max-w-[1200px] px-4 py-24 text-center sm:px-8 lg:px-12">
        <h1 className="mx-auto mb-6 max-w-[18ch]">
          {texts.headingBefore}
          <em className="text-highlight">{texts.headingHighlight}</em>
        </h1>
        <p className="mx-auto mb-10 max-w-prose text-muted-foreground">{texts.text}</p>
        <Button onClick={() => retry()}>
          <RotateCw data-icon="inline-start" aria-hidden="true" />
          {texts.retry}
        </Button>
      </div>
    </div>
  );
}
