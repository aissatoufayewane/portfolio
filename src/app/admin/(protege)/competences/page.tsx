import type { Metadata } from "next";
import { AdminPageHeader } from "@/components/admin/AdminShell";
import { SkillsManager } from "@/components/admin/skills/SkillsManager";
import { SkillsSectionForm } from "@/components/admin/skills/SkillsSectionForm";
import { getSkillsForAdmin } from "@/lib/data/admin";

export const metadata: Metadata = { title: "Compétences" };

// Page de l'Admin : données lues en direct (session + base), la navigation peut attendre un instant (voulu).
export const instant = false;

// Module Compétences : titre de section, catégories et compétences
export default async function SkillsAdminPage() {
  const { section, categories } = await getSkillsForAdmin();

  return (
    <>
      <AdminPageHeader
        title="Compétences"
        description="Vos catégories (les cartes du site) et les compétences qu'elles contiennent, dans l'ordre de votre choix."
      />
      <div className="space-y-6">
        <section aria-labelledby="bloc-section" className="rounded-xl border bg-card p-5 text-card-foreground sm:p-6">
          <h2 id="bloc-section" className="mb-1 text-[1.25rem] lg:text-[1.375rem]">
            Titre et introduction
          </h2>
          <p className="mb-5 text-sm text-muted-foreground">Le titre de la section et la phrase affichée en dessous.</p>
          <SkillsSectionForm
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

        <section aria-labelledby="bloc-categories">
          <h2 id="bloc-categories" className="mb-1 text-[1.25rem] lg:text-[1.375rem]">
            Catégories et compétences
          </h2>
          <p className="mb-5 text-sm text-muted-foreground">
            Chaque catégorie est une carte du site ; les compétences y apparaissent en pastilles, dans cet ordre.
          </p>
          <SkillsManager categories={categories} />
        </section>
      </div>
    </>
  );
}
