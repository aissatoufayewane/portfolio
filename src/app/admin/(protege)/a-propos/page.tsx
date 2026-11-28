import type { Metadata } from "next";
import { AboutSectionForm } from "@/components/admin/about/AboutSectionForm";
import { CentresInteretManager } from "@/components/admin/about/CentresInteretManager";
import { LanguesManager } from "@/components/admin/about/LanguesManager";
import { AdminPageHeader } from "@/components/admin/AdminShell";
import { getAboutForAdmin } from "@/lib/data/admin";

export const metadata: Metadata = { title: "À propos" };

// Page de l'Admin : données lues en direct (session + base), la navigation peut attendre un instant (voulu).
export const instant = false;

function Block({ id, title, description, children }: { id: string; title: string; description: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className="rounded-xl border bg-card p-5 text-card-foreground sm:p-6">
      <h2 id={id} className="mb-1 text-[1.25rem] lg:text-[1.375rem]">
        {title}
      </h2>
      <p className="mb-5 text-sm text-muted-foreground">{description}</p>
      {children}
    </section>
  );
}

// Module À propos : titre de section, présentation, centres d'intérêt, langues
export default async function AboutAdminPage() {
  const { section, presentation, centres, langues } = await getAboutForAdmin();

  return (
    <>
      <AdminPageHeader title="À propos" description="La section qui vous présente : votre parcours en quelques mots, ce qui vous anime et vos langues." />
      <div className="space-y-6">
        <Block id="bloc-section" title="Titre et présentation" description="Le titre de la section et le texte de la carte « Qui je suis ».">
          <AboutSectionForm
            initial={{
              titre_fr: section.titre_fr,
              titre_en: section.titre_en ?? "",
              mot_en_valeur_fr: section.mot_en_valeur_fr ?? "",
              mot_en_valeur_en: section.mot_en_valeur_en ?? "",
              presentation_fr: presentation.presentation_fr,
              presentation_en: presentation.presentation_en ?? "",
            }}
          />
        </Block>
        <Block id="bloc-centres" title="Centres d'intérêt" description="Affichés en pastilles dans la carte « Ce qui m'anime », dans cet ordre.">
          <CentresInteretManager items={centres} />
        </Block>
        <Block id="bloc-langues" title="Langues" description="Affichées dans la carte « Langues », dans cet ordre.">
          <LanguesManager items={langues} />
        </Block>
      </div>
    </>
  );
}
