import type { Metadata } from "next";
import { Lock } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/AdminShell";
import { ResourcesManager } from "@/components/admin/ressources/ResourcesManager";
import { getResourcesForAdmin } from "@/lib/data/admin";

export const metadata: Metadata = { title: "Mes ressources" };

// Page de l'Admin : données lues en direct (session + base), la navigation peut attendre un instant (voulu).
export const instant = false;

// Module Ressources : supports de cours, documents et liens, classés par module, thématique et compétence.
// Espace PRIVÉ : rien n'est affiché sur le site public.
export default async function RessourcesAdminPage() {
  const data = await getResourcesForAdmin();

  return (
    <>
      <AdminPageHeader
        title="Mes ressources"
        description="Vos supports de cours, documents pédagogiques et liens utiles, classés par module, thématique et compétence."
      />
      <p className="mb-6 flex items-start gap-3 rounded-xl border bg-secondary/50 p-4 text-sm">
        <Lock className="mt-0.5 size-4 shrink-0 text-highlight" aria-hidden="true" />
        Espace privé : ces ressources ne sont jamais affichées sur le site. Les fichiers sont rangés dans un stockage privé et ne
        s&apos;ouvrent que par un lien temporaire, quand vous êtes connectée.
      </p>
      {data ? (
        <ResourcesManager ressources={data.ressources} competences={data.competences} />
      ) : (
        <p className="rounded-xl border border-warning/40 bg-warning/10 p-4 text-sm">
          Le module n&apos;est pas encore prêt : le fichier SQL de mise à jour doit d&apos;abord être exécuté dans Supabase.
        </p>
      )}
    </>
  );
}
