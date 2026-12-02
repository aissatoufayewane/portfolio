import type { Metadata } from "next";
import { AdminPageHeader } from "@/components/admin/AdminShell";
import { ProfilForm } from "@/components/admin/ProfilForm";
import { StatutPicker } from "@/components/admin/StatutPicker";
import { getProfilForAdmin } from "@/lib/data/admin";

export const metadata: Metadata = { title: "Profil et Hero" };

// Page de l'Admin : données lues en direct (session + base), la navigation peut attendre un instant (voulu).
export const instant = false;

// Module Profil et Hero : données lues avec la session admin (sans cache)
export default async function ProfilPage() {
  const profil = await getProfilForAdmin();

  return (
    <>
      <AdminPageHeader
        title="Profil et Hero"
        description="Ce qui s'affiche en haut de votre site : votre nom, votre titre, votre accroche et votre photo."
      />
      <StatutPicker initial={profil.statut ?? "aucun"} />
      <ProfilForm
        photoUrl={profil.photo_url}
        initial={{
          nom: profil.nom,
          titre_fr: profil.titre_fr,
          titre_en: profil.titre_en ?? "",
          accroche_fr: profil.accroche_fr,
          accroche_en: profil.accroche_en ?? "",
          mot_en_valeur_fr: profil.mot_en_valeur_fr ?? "",
          mot_en_valeur_en: profil.mot_en_valeur_en ?? "",
          intro_fr: profil.intro_fr,
          intro_en: profil.intro_en ?? "",
          photo_alt_fr: profil.photo_alt_fr,
          photo_alt_en: profil.photo_alt_en ?? "",
        }}
      />
    </>
  );
}
