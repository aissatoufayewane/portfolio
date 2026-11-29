import type { Metadata } from "next";
import { RootDocument } from "@/components/RootDocument";

// Toutes les pages de l'Admin : jamais indexées par les moteurs de recherche
export const metadata: Metadata = {
  title: { default: "Administration", template: "%s · Admin" },
  robots: { index: false, follow: false },
};

// Mise en page racine de l'Admin (connexion comprise), toujours en français.
// Pas d'en-tête ni de pied de page du site public.
export default function AdminRootLayout({ children }: LayoutProps<"/admin">) {
  return (
    <RootDocument lang="fr">
      <div className="flex min-h-full flex-1 flex-col">{children}</div>
    </RootDocument>
  );
}
