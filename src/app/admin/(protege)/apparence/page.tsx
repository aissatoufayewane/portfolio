import type { Metadata } from "next";
import { AdminPageHeader } from "@/components/admin/AdminShell";
import { AppearanceForm } from "@/components/admin/appearance/AppearanceForm";
import { getApparenceForAdmin } from "@/lib/data/admin";

export const metadata: Metadata = { title: "Apparence" };

// Page de l'Admin : données lues en direct (session + base), la navigation peut attendre un instant (voulu).
export const instant = false;

// Module Apparence : couleur principale, polices et thème par défaut (choix limités aux règles de design)
export default async function ApparenceAdminPage() {
  const apparence = await getApparenceForAdmin();

  return (
    <>
      <AdminPageHeader
        title="Apparence"
        description="La couleur principale, les polices et le thème du site, parmi des choix qui respectent les règles de design."
      />
      <AppearanceForm initial={apparence} />
    </>
  );
}
