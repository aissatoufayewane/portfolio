import type { Metadata } from "next";
import { AdminPageHeader } from "@/components/admin/AdminShell";
import { MaintenanceForm } from "@/components/admin/maintenance/MaintenanceForm";
import { getContactForAdmin, getMaintenanceForAdmin, getProfilForAdmin } from "@/lib/data/admin";

export const metadata: Metadata = { title: "Maintenance" };

// Page de l'Admin : données lues en direct (session + base), la navigation peut attendre un instant (voulu).
export const instant = false;

// Module Maintenance : page affichée aux visiteurs pendant les travaux sur le site
export default async function MaintenanceAdminPage() {
  const [maintenance, profil, contact] = await Promise.all([getMaintenanceForAdmin(), getProfilForAdmin(), getContactForAdmin()]);

  return (
    <>
      <AdminPageHeader
        title="Maintenance"
        description="Une page personnalisée, affichée à la place du site pendant que vous faites des travaux."
      />
      {maintenance ? (
        <MaintenanceForm
          name={profil.nom}
          email={contact.coordonnees.email}
          initial={{
            active: maintenance.active,
            titre_fr: maintenance.titre_fr,
            titre_en: maintenance.titre_en ?? "",
            message_fr: maintenance.message_fr,
            message_en: maintenance.message_en ?? "",
            retour_prevu: maintenance.retour_prevu ?? "",
          }}
        />
      ) : (
        <p className="rounded-xl border border-warning/40 bg-warning/10 p-4 text-sm">
          Le module n&apos;est pas encore prêt : le fichier SQL de mise à jour doit d&apos;abord être exécuté dans Supabase.
        </p>
      )}
    </>
  );
}
