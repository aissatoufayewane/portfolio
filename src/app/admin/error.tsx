"use client";

import { ErrorView } from "@/components/site/ErrorView";
import { fr } from "@/lib/i18n/fr";

// Erreur de chargement dans l'Admin : message simple, sans détail technique
export default function AdminErrorPage({ retry }: { error: Error; retry: () => void }) {
  return <ErrorView texts={fr.error} retry={retry} />;
}
