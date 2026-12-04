"use client";

import Link from "next/link";
import { Construction, TriangleAlert } from "lucide-react";
import { useAdminHref } from "@/components/admin/AdminPathProvider";
import { FormStatus } from "@/components/admin/forms/fields";
import { Toggle } from "@/components/admin/forms/Toggle";
import { useAdminAction } from "@/components/admin/forms/use-admin-action";
import { setMaintenanceActive } from "@/lib/actions/admin/maintenance";
import { cn } from "@/lib/utils";

// Interrupteur rapide du mode maintenance, sur le tableau de bord (les textes se modifient dans le module Maintenance)
export function MaintenanceQuickToggle({ active }: { active: boolean }) {
  const { status, pending, run } = useAdminAction();
  const adminHref = useAdminHref();

  return (
    <section
      aria-labelledby="titre-maintenance-rapide"
      className={cn(
        "mb-6 rounded-xl border p-5 sm:p-6",
        active ? "border-warning/50 bg-warning/10" : "bg-card text-card-foreground",
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0 flex-1">
          <h2 id="titre-maintenance-rapide" className="mb-1 flex items-center gap-2 text-[1.125rem] lg:text-[1.25rem]">
            {active ? (
              <TriangleAlert className="size-5 text-warning" aria-hidden="true" />
            ) : (
              <Construction className="size-5 text-highlight" aria-hidden="true" />
            )}
            Mode maintenance
          </h2>
          <p className="text-sm text-muted-foreground">
            {active
              ? "Activé : les visiteurs voient la page de maintenance. L'Admin reste accessible."
              : "Désactivé : le site est ouvert normalement aux visiteurs."}{" "}
            <Link href={adminHref("/maintenance")} className="font-medium hover:underline">
              Modifier la page
            </Link>
          </p>
        </div>
        <Toggle
          label={active ? "Maintenance activée" : "Activer la maintenance"}
          checked={active}
          disabled={pending}
          onChange={(next) => run(() => setMaintenanceActive(next))}
        />
      </div>
      {status && (
        <div className="mt-3">
          <FormStatus status={status} />
        </div>
      )}
    </section>
  );
}
