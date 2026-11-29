"use client";

import { ErrorView } from "@/components/site/ErrorView";
import { en } from "@/lib/i18n/en";

// Erreur de chargement sur le site anglais
export default function ErrorPageEn({ retry }: { error: Error; retry: () => void }) {
  return <ErrorView texts={en.error} retry={retry} />;
}
