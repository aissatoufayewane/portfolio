import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminPageHeader } from "@/components/admin/AdminShell";
import { EtapesManager } from "@/components/admin/projects/EtapesManager";
import { GalleryManager } from "@/components/admin/projects/GalleryManager";
import { ProjectForm } from "@/components/admin/projects/ProjectForm";
import { getProjectForAdmin } from "@/lib/data/admin";
import { projetIdSchema } from "@/lib/validations/projects";

export const metadata: Metadata = { title: "Modifier un projet" };

// Page de l'Admin : données lues en direct (session + base), la navigation peut attendre un instant (voulu).
export const instant = false;

// Fiche d'un projet existant + étapes de sa démarche
export default async function EditProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  // Identifiant mal formé ou projet inexistant → page 404
  if (!projetIdSchema.safeParse(id).success) notFound();
  const projet = await getProjectForAdmin(id);
  if (!projet) notFound();

  return (
    <>
      <AdminPageHeader title={projet.titre_fr} description="Modifiez la carte, l'étude de cas et la publication de ce projet." />
      <div className="space-y-6">
        <ProjectForm
          projectId={projet.id}
          coverUrl={projet.image_couverture_url}
          initial={{
            titre_fr: projet.titre_fr,
            titre_en: projet.titre_en ?? "",
            slug: projet.slug,
            domaine_fr: projet.domaine_fr,
            domaine_en: projet.domaine_en ?? "",
            description_courte_fr: projet.description_courte_fr,
            description_courte_en: projet.description_courte_en ?? "",
            outils: projet.outils.join(", "),
            video_url: projet.video_url ?? "",
            demo_url: projet.demo_url ?? "",
            image_couverture_alt_fr: projet.image_couverture_alt_fr,
            image_couverture_alt_en: projet.image_couverture_alt_en ?? "",
            contexte_fr: projet.contexte_fr ?? "",
            contexte_en: projet.contexte_en ?? "",
            role_fr: projet.role_fr ?? "",
            role_en: projet.role_en ?? "",
            resultats_fr: projet.resultats_fr ?? "",
            resultats_en: projet.resultats_en ?? "",
            publie: projet.publie,
            phare: projet.phare,
          }}
        />

        <section aria-labelledby="bloc-demarche" className="rounded-xl border bg-card p-5 text-card-foreground sm:p-6">
          <h2 id="bloc-demarche" className="mb-1 text-[1.25rem] lg:text-[1.375rem]">
            Démarche
          </h2>
          <p className="mb-5 text-sm text-muted-foreground">
            Les étapes clés, numérotées dans l&apos;étude de cas. Chaque modification est enregistrée immédiatement.
          </p>
          <EtapesManager projectId={projet.id} etapes={projet.projet_etapes} />
        </section>

        <section aria-labelledby="bloc-galerie" className="rounded-xl border bg-card p-5 text-card-foreground sm:p-6">
          <h2 id="bloc-galerie" className="mb-1 text-[1.25rem] lg:text-[1.375rem]">
            Galerie
          </h2>
          <p className="mb-5 text-sm text-muted-foreground">
            Les images affichées en bas de l&apos;étude de cas, dans cet ordre. Chaque image a besoin d&apos;un texte alternatif.
          </p>
          <GalleryManager projectId={projet.id} projectTitle={projet.titre_fr} images={projet.projet_images} />
        </section>
      </div>
    </>
  );
}
