import { Suspense } from "react";
import { connection } from "next/server";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { VisitTracker } from "@/components/site/VisitTracker";
import { MaintenanceView } from "@/components/site/pages/MaintenanceView";
import { getMaintenanceContent } from "@/lib/data/site";
import { fetchProfil } from "@/lib/data/content";
import { getDictionary, type Locale } from "@/lib/i18n";

// N'affiche rien : attend seulement la vraie visite (voir plus bas)
async function RequestTimeMarker() {
  await connection();
  return null;
}

// Mise en page du site public (français et anglais) : lien d'évitement, en-tête, contenu, pied de page.
// Si le mode maintenance est activé dans l'Admin, toutes les pages publiques affichent la page de maintenance.
// (L'Admin a sa propre mise en page : il reste toujours accessible.)
export async function SiteShell({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  const dict = getDictionary(locale);
  const maintenance = await getMaintenanceContent(locale);

  if (maintenance) {
    const profil = await fetchProfil();
    return (
      <main id="contenu" className="flex flex-1 flex-col">
        {/* Repère invisible : indique à Next.js que la page reste « à la demande » pendant la maintenance
            (sinon, la construction du site échoue sur les pages projets, dont le contenu n'est plus affiché) */}
        <Suspense fallback={null}>
          <RequestTimeMarker />
        </Suspense>
        <MaintenanceView
          name={profil.nom}
          title={maintenance.title}
          message={maintenance.message}
          returnDate={maintenance.returnDate}
          email={profil.email}
          dateLocale={dict.meta.dateLocale}
          labels={dict.maintenance}
        />
      </main>
    );
  }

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
      {/* Compteur de visites anonyme (aucun cookie, aucune donnée personnelle) */}
      <VisitTracker />
    </>
  );
}
