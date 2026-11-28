import type { Metadata } from "next";

// Toutes les pages de l'Admin : jamais indexées par les moteurs de recherche
export const metadata: Metadata = {
  title: { default: "Administration", template: "%s · Admin" },
  robots: { index: false, follow: false },
};

// Mise en page commune à tout l'Admin (connexion comprise).
// Pas d'en-tête ni de pied de page du site public.
export default function AdminRootLayout({ children }: LayoutProps<"/admin">) {
  return <div className="flex min-h-full flex-1 flex-col">{children}</div>;
}
