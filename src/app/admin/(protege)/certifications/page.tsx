import type { Metadata } from "next";
import { AdminPageHeader } from "@/components/admin/AdminShell";
import { CertificationsManager } from "@/components/admin/certifications/CertificationsManager";
import { SectionTextForm } from "@/components/admin/forms/SectionTextForm";
import { updateCertificationsSection } from "@/lib/actions/admin/certifications";
import { getCertificationsForAdmin } from "@/lib/data/admin";

export const metadata: Metadata = { title: "Certifications" };

// Page de l'Admin : données lues en direct (session + base), la navigation peut attendre un instant (voulu).
export const instant = false;

// Module Certifications : section du site + certifications, attestations et liens de vérification
export default async function CertificationsAdminPage() {
  const data = await getCertificationsForAdmin();

  return (
    <>
      <AdminPageHeader
        title="Certifications"
        description="Vos certifications et attestations. Choisissez celles qui s'affichent sur le portfolio, et si leur attestation peut être ouverte par les visiteurs."
      />
      {data ? (
        <div className="space-y-6">
          <section aria-labelledby="bloc-section" className="rounded-xl border bg-card p-5 text-card-foreground sm:p-6">
            <h2 id="bloc-section" className="mb-1 text-[1.25rem] lg:text-[1.375rem]">
              Titre et introduction
            </h2>
            <p className="mb-5 text-sm text-muted-foreground">Le titre de la section « Certifications » du site.</p>
            <SectionTextForm
              idPrefix="certifications-section"
              action={updateCertificationsSection}
              titleHint="Recopiez exactement un mot du titre (par exemple « certifications »)."
              initial={{
                titre_fr: data.section.titre_fr,
                titre_en: data.section.titre_en ?? "",
                mot_en_valeur_fr: data.section.mot_en_valeur_fr ?? "",
                mot_en_valeur_en: data.section.mot_en_valeur_en ?? "",
                intro_fr: data.section.intro_fr ?? "",
                intro_en: data.section.intro_en ?? "",
              }}
            />
          </section>
          <CertificationsManager certifications={data.certifications} />
        </div>
      ) : (
        <p className="rounded-xl border border-warning/40 bg-warning/10 p-4 text-sm">
          Le module n&apos;est pas encore prêt : le fichier SQL de mise à jour doit d&apos;abord être exécuté dans Supabase.
        </p>
      )}
    </>
  );
}
