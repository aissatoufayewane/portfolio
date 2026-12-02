"use client";

import { useState } from "react";
import { FormStatus } from "@/components/admin/forms/fields";
import { useAdminAction } from "@/components/admin/forms/use-admin-action";
import { updateStatut } from "@/lib/actions/admin/profil";
import { STATUTS, STATUT_LABELS, type Statut } from "@/lib/validations/profil-statut";
import { cn } from "@/lib/utils";

// Choix du badge de disponibilité (boutons radio accessibles, enregistrement immédiat)
export function StatutPicker({ initial }: { initial: Statut }) {
  const [value, setValue] = useState<Statut>(initial);
  const { status, pending, run } = useAdminAction();

  function choose(next: Statut) {
    if (next === value) return;
    const previous = value;
    setValue(next);
    run(async () => {
      const result = await updateStatut(next);
      if (!result.ok) setValue(previous);
      return result;
    });
  }

  return (
    <section aria-labelledby="titre-badge" className="mb-6 rounded-xl border bg-card p-5 text-card-foreground sm:p-6">
      <h2 id="titre-badge" className="mb-1 text-[1.25rem] lg:text-[1.375rem]">
        Badge de disponibilité
      </h2>
      <p className="mb-4 text-sm text-muted-foreground">
        Affiché en haut du site, près de votre nom (traduit automatiquement en anglais). Enregistré dès que vous cliquez.
      </p>
      <fieldset disabled={pending}>
        <legend className="sr-only">Badge affiché sur le site</legend>
        <div className="flex flex-wrap gap-2">
          {STATUTS.map((statut) => (
            <label
              key={statut}
              className={cn(
                "inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors duration-200 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring",
                value === statut ? "border-highlight bg-secondary text-secondary-foreground" : "text-muted-foreground hover:bg-secondary/60",
              )}
            >
              <input
                type="radio"
                name="statut"
                value={statut}
                checked={value === statut}
                onChange={() => choose(statut)}
                className="sr-only"
              />
              {statut !== "aucun" && (
                <span
                  aria-hidden="true"
                  className={cn("size-2 rounded-full", statut === "disponible" || statut === "freelance" ? "bg-success" : "bg-muted-foreground")}
                />
              )}
              {STATUT_LABELS[statut]}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="mt-3">
        <FormStatus status={status} />
      </div>
    </section>
  );
}
