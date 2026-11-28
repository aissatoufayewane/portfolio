import type { Metadata } from "next";
import { AdminPageHeader } from "@/components/admin/AdminShell";
import { ProjectForm } from "@/components/admin/projects/ProjectForm";

export const metadata: Metadata = { title: "Nouveau projet" };

// Page de l'Admin : la navigation peut attendre un instant (voulu).
export const instant = false;

// Création d'un projet : masqué par défaut ; les étapes s'ajoutent après le premier enregistrement
export default function NewProjectPage() {
  return (
    <>
      <AdminPageHeader
        title="Nouveau projet"
        description="Remplissez au moins la carte du projet. Il reste masqué tant que vous ne le publiez pas. Les étapes de la démarche s'ajoutent après la création."
      />
      <ProjectForm
        coverUrl={null}
        initial={{
          titre_fr: "",
          titre_en: "",
          slug: "",
          domaine_fr: "",
          domaine_en: "",
          description_courte_fr: "",
          description_courte_en: "",
          outils: "",
          video_url: "",
          demo_url: "",
          image_couverture_alt_fr: "",
          image_couverture_alt_en: "",
          contexte_fr: "",
          contexte_en: "",
          role_fr: "",
          role_en: "",
          resultats_fr: "",
          resultats_en: "",
          publie: false,
          phare: false,
        }}
      />
    </>
  );
}
