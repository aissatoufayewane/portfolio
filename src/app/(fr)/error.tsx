"use client";

import { ErrorView } from "@/components/site/ErrorView";
import { fr } from "@/lib/i18n/fr";

// Erreur de chargement sur le site français
export default function ErrorPage({ retry }: { error: Error; retry: () => void }) {
  return <ErrorView texts={fr.error} retry={retry} />;
}
