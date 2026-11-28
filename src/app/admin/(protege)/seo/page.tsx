import type { Metadata } from "next";
import { AdminPageHeader } from "@/components/admin/AdminShell";
import { SeoForm } from "@/components/admin/seo/SeoForm";
import { getSeoForAdmin } from "@/lib/data/admin";
import { getSiteUrl } from "@/lib/site-url";

export const metadata: Metadata = { title: "SEO" };

// Page de l'Admin : données lues en direct (session + base), la navigation peut attendre un instant (voulu).
export const instant = false;

// Module SEO : référencement Google et partage sur les réseaux
export default async function SeoAdminPage() {
  const seo = await getSeoForAdmin();

  return (
    <>
      <AdminPageHeader
        title="SEO"
        description="Comment votre site apparaît dans Google et quand vous partagez son lien."
      />
      <SeoForm
        siteUrl={getSiteUrl()}
        imageUrl={seo.image_partage_url}
        initial={{
          titre_fr: seo.titre_fr,
          titre_en: seo.titre_en ?? "",
          description_fr: seo.description_fr,
          description_en: seo.description_en ?? "",
        }}
      />
    </>
  );
}
