import { LoaderCircle } from "lucide-react";

// Écran de chargement des pages de l'Admin.
// Next.js entoure automatiquement chaque page de ce dossier d'un <Suspense> qui affiche ce composant :
// le menu reste visible et seule la zone de contenu affiche « Chargement… ».
export default function AdminPageLoading() {
  return (
    <div role="status" className="flex min-h-[40vh] items-center justify-center gap-2 text-muted-foreground">
      <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />
      Chargement…
    </div>
  );
}
