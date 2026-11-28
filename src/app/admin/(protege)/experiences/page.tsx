import type { Metadata } from "next";
import { AdminPageHeader } from "@/components/admin/AdminShell";
import { ExperiencesManager } from "@/components/admin/experiences/ExperiencesManager";
import { SectionTextForm } from "@/components/admin/forms/SectionTextForm";
import { updateParcoursSection } from "@/lib/actions/admin/experiences";
import { getExperiencesForAdmin } from "@/lib/data/admin";

export const metadata: Metadata = { title: "Expériences et formations" };

// Page de l'Admin : données lues en direct (session + base), la navigation peut attendre un instant (voulu).
export const instant = false;

// Module Expériences et formations : section « Mon parcours » + les deux frises
export default async function ExperiencesAdminPage() {
  const { section, experiences } = await getExperiencesForAdmin();

  return (
    <>
      <AdminPageHeader
        title="Expériences et formations"
        description="Votre parcours. Sur le site, chaque frise est triée automatiquement par date, de la plus récente à la plus ancienne : pour changer l'ordre, modifiez les dates."
      />
      <div className="space-y-6">
        <section aria-labelledby="bloc-section" className="rounded-xl border bg-card p-5 text-card-foreground sm:p-6">
          <h2 id="bloc-section" className="mb-1 text-[1.25rem] lg:text-[1.375rem]">
            Titre et introduction
          </h2>
          <p className="mb-5 text-sm text-muted-foreground">Le titre de la section « Mon parcours ».</p>
          <SectionTextForm
            idPrefix="parcours-section"
            action={updateParcoursSection}
            titleHint="Recopiez exactement un mot du titre (par exemple « parcours »)."
            initial={{
              titre_fr: section.titre_fr,
              titre_en: section.titre_en ?? "",
              mot_en_valeur_fr: section.mot_en_valeur_fr ?? "",
              mot_en_valeur_en: section.mot_en_valeur_en ?? "",
              intro_fr: section.intro_fr ?? "",
              intro_en: section.intro_en ?? "",
            }}
          />
        </section>
        <ExperiencesManager experiences={experiences} />
      </div>
    </>
  );
}
