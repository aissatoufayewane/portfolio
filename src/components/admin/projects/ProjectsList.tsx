"use client";

import Link from "next/link";
import { ExternalLink, Pencil, Plus, Star } from "lucide-react";
import { useAdminHref } from "@/components/admin/AdminPathProvider";
import { FormStatus } from "@/components/admin/forms/fields";
import { ConfirmDeleteButton, ReorderButtons } from "@/components/admin/forms/list-controls";
import { Toggle } from "@/components/admin/forms/Toggle";
import { useAdminAction } from "@/components/admin/forms/use-admin-action";
import { buttonVariants } from "@/components/ui/button";
import { deleteProject, moveProject, toggleProjectFlag } from "@/lib/actions/admin/projects";
import type { AdminProjetSummary } from "@/lib/data/admin";
import { cn } from "@/lib/utils";

// Liste de tous les projets : statut, interrupteurs rapides, ordre, modification, suppression
export function ProjectsList({ projets }: { projets: AdminProjetSummary[] }) {
  const adminHref = useAdminHref();
  const { status, pending, run } = useAdminAction();

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Link href={adminHref("/projets/nouveau")} className={cn(buttonVariants(), "no-underline")}>
          <Plus data-icon="inline-start" aria-hidden="true" />
          Nouveau projet
        </Link>
      </div>

      <ul className="divide-y rounded-xl border bg-card text-card-foreground">
        {projets.length === 0 && <li className="p-5 text-sm text-muted-foreground">Aucun projet pour l&apos;instant.</li>}
        {projets.map((projet, index) => (
          <li key={projet.id} className="flex flex-col gap-3 p-4 lg:flex-row lg:items-center">
            <div className="flex min-w-0 flex-1 items-center gap-4">
              <div className="relative aspect-[4/3] w-20 shrink-0 overflow-hidden rounded-lg bg-secondary">
                {projet.image_couverture_url && (
                  // eslint-disable-next-line @next/next/no-img-element -- miniature de l'Admin (petite, non publique)
                  <img src={projet.image_couverture_url} alt="" className="h-full w-full object-cover" />
                )}
              </div>
              <div className="min-w-0">
                <p className="flex flex-wrap items-center gap-2 font-medium">
                  {projet.titre_fr}
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-xs font-medium",
                      projet.publie ? "bg-success/15 text-success" : "bg-muted text-muted-foreground",
                    )}
                  >
                    {projet.publie ? "Publié" : "Masqué"}
                  </span>
                  {projet.phare && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2 py-0.5 text-xs font-medium text-highlight">
                      <Star className="size-3" aria-hidden="true" />
                      Phare
                    </span>
                  )}
                </p>
                <p className="truncate text-sm text-muted-foreground">
                  {projet.domaine_fr} · /projets/{projet.slug}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <Toggle
                label="Publié"
                checked={projet.publie}
                disabled={pending}
                onChange={(value) => run(() => toggleProjectFlag(projet.id, "publie", value))}
              />
              <Toggle
                label="Phare"
                checked={projet.phare}
                disabled={pending}
                onChange={(value) => run(() => toggleProjectFlag(projet.id, "phare", value))}
              />
              <div className="flex items-center">
                <ReorderButtons
                  itemLabel={projet.titre_fr}
                  isFirst={index === 0}
                  isLast={index === projets.length - 1}
                  disabled={pending}
                  onMove={(direction) => run(() => moveProject(projet.id, direction))}
                />
                <Link
                  href={adminHref(`/projets/${projet.id}`)}
                  aria-label={`Modifier « ${projet.titre_fr} »`}
                  className={cn(buttonVariants({ variant: "ghost", size: "icon" }), "no-underline")}
                >
                  <Pencil aria-hidden="true" />
                </Link>
                {projet.publie && (
                  <Link
                    href={`/projets/${projet.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Voir « ${projet.titre_fr} » sur le site (nouvel onglet)`}
                    className={cn(buttonVariants({ variant: "ghost", size: "icon" }), "no-underline")}
                  >
                    <ExternalLink aria-hidden="true" />
                  </Link>
                )}
                <ConfirmDeleteButton
                  itemLabel={projet.titre_fr}
                  disabled={pending}
                  description="Le projet, les étapes de sa démarche et toutes ses images seront supprimés définitivement, et disparaîtront du site."
                  onConfirm={() => run(() => deleteProject(projet.id))}
                />
              </div>
            </div>
          </li>
        ))}
      </ul>

      {status && (
        <div className="fixed right-4 bottom-4 left-4 z-40 sm:left-auto sm:w-96">
          <FormStatus status={status} />
        </div>
      )}
    </div>
  );
}
