import type { Metadata } from "next";
import { AdminPageHeader } from "@/components/admin/AdminShell";
import { CvManager } from "@/components/admin/cv/CvManager";
import { getCvForAdmin } from "@/lib/data/admin";
import { cvFileName } from "@/lib/data/site";

export const metadata: Metadata = { title: "CV" };

// Page de l'Admin : données lues en direct (session + base), la navigation peut attendre un instant (voulu).
export const instant = false;

// Module CV : le fichier PDF ouvert par le bouton « Voir mon CV »
export default async function CvAdminPage() {
  const { cvUrl, uploadedAt, size, nom, cvActif } = await getCvForAdmin();

  return (
    <>
      <AdminPageHeader
        title="CV"
        description="Le fichier PDF ouvert dans un nouvel onglet par le bouton « Voir mon CV » de la section Contact."
      />
      <CvManager cvUrl={cvUrl} cvActif={cvActif} uploadedAt={uploadedAt} size={size} downloadName={cvFileName(nom)} />
    </>
  );
}
