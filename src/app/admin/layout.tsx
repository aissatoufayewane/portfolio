import type { Metadata } from "next";
import { AdminPathProvider } from "@/components/admin/AdminPathProvider";
import { RootDocument } from "@/components/RootDocument";
import { getAdminBase } from "@/lib/admin-path";

// Toutes les pages de l'Admin : jamais indexées par les moteurs de recherche
export const metadata: Metadata = {
  title: { default: "Administration", template: "%s · Admin" },
  robots: { index: false, follow: false },
};

// Mise en page racine de l'Admin (connexion comprise), toujours en français.
// Pas d'en-tête ni de pied de page du site public.
// AdminPathProvider : les liens de l'Admin utilisent l'adresse personnalisée (ADMIN_PATH).
export default function AdminRootLayout({ children }: LayoutProps<"/admin">) {
  return (
    <RootDocument lang="fr">
      <AdminPathProvider base={getAdminBase()}>
        <div className="flex min-h-full flex-1 flex-col">{children}</div>
      </AdminPathProvider>
    </RootDocument>
  );
}
