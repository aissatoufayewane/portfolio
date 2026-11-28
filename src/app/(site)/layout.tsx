import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";

// Mise en page du site public. Le dossier (site) est un « groupe de routes » :
// il n'apparaît pas dans l'adresse, mais permet à l'Admin d'avoir sa propre mise en page.
export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      {/* Lien d'évitement : premier élément atteint au clavier, visible seulement au focus */}
      <a
        href="#contenu"
        className="sr-only z-50 rounded-full bg-primary px-6 py-3 text-primary-foreground no-underline focus:not-sr-only focus:fixed focus:top-4 focus:left-4"
      >
        Aller au contenu
      </a>
      <Header />
      <main id="contenu" className="flex-1 pt-16 lg:pt-20">
        {children}
      </main>
      <Footer />
    </>
  );
}
