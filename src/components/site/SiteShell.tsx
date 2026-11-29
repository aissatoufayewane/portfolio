import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { getDictionary, type Locale } from "@/lib/i18n";

// Mise en page du site public (français et anglais) : lien d'évitement, en-tête, contenu, pied de page
export function SiteShell({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  const dict = getDictionary(locale);
  return (
    <>
      {/* Lien d'évitement : premier élément atteint au clavier, visible seulement au focus */}
      <a
        href="#contenu"
        className="sr-only z-50 rounded-full bg-primary px-6 py-3 text-primary-foreground no-underline focus:not-sr-only focus:fixed focus:top-4 focus:left-4"
      >
        {dict.common.skipToContent}
      </a>
      <Header locale={locale} />
      <main id="contenu" className="flex flex-1 flex-col pt-16 lg:pt-20">
        {children}
      </main>
      <Footer locale={locale} />
    </>
  );
}
