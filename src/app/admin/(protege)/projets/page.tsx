import type { Metadata } from "next";
import { AdminPageHeader } from "@/components/admin/AdminShell";
import { SectionTextForm } from "@/components/admin/forms/SectionTextForm";
import { ProjectsList } from "@/components/admin/projects/ProjectsList";
import { updateProjectsSection } from "@/lib/actions/admin/projects";
import { getProjectsListForAdmin } from "@/lib/data/admin";

export const metadata: Metadata = { title: "Projets" };

// Page de l'Admin : données lues en direct (session + base), la navigation peut attendre un instant (voulu).
export const instant = false;

// Module Projets (partie a) : texte de la section + liste de tous les projets
export default async function ProjectsAdminPage() {
  const { section, projets } = await getProjectsListForAdmin();

  return (
    <>
      <AdminPageHeader
        title="Projets"
        description="Vos projets, publiés ou masqués. Seuls les projets publiés apparaissent sur le site ; les projets « phares » s'affichent en premier."
      />
      <div className="space-y-6">
        <section aria-labelledby="bloc-section" className="rounded-xl border bg-card p-5 text-card-foreground sm:p-6">
          <h2 id="bloc-section" className="mb-1 text-[1.25rem] lg:text-[1.375rem]">
            Titre et introduction
          </h2>
          <p className="mb-5 text-sm text-muted-foreground">Le titre de la section Projets et la phrase affichée en dessous.</p>
          <SectionTextForm
            idPrefix="projets-section"
            action={updateProjectsSection}
            titleHint="Recopiez exactement un mot du titre (par exemple « projets »)."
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

        <section aria-labelledby="bloc-liste">
          <h2 id="bloc-liste" className="mb-4 text-[1.25rem] lg:text-[1.375rem]">
            Tous les projets
          </h2>
          <ProjectsList projets={projets} />
        </section>
      </div>
    </>
  );
}
