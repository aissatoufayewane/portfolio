import type { Metadata } from "next";
import { AdminPageHeader } from "@/components/admin/AdminShell";
import { CoordonneesForm } from "@/components/admin/contact/CoordonneesForm";
import { ReseauxManager } from "@/components/admin/contact/ReseauxManager";
import { SectionTextForm } from "@/components/admin/forms/SectionTextForm";
import { updateContactSection } from "@/lib/actions/admin/contact";
import { getContactForAdmin } from "@/lib/data/admin";

export const metadata: Metadata = { title: "Contact et réseaux" };

// Page de l'Admin : données lues en direct (session + base), la navigation peut attendre un instant (voulu).
export const instant = false;

function Block({ id, title, description, children }: { id: string; title: string; description: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className="rounded-xl border bg-card p-5 text-card-foreground sm:p-6">
      <h2 id={id} className="mb-1 text-[1.25rem] lg:text-[1.375rem]">
        {title}
      </h2>
      <p className="mb-5 text-sm text-muted-foreground">{description}</p>
      {children}
    </section>
  );
}

// Module Contact et réseaux : texte de la section, e-mail, WhatsApp, réseaux sociaux
export default async function ContactAdminPage() {
  const { section, coordonnees, liens } = await getContactForAdmin();

  return (
    <>
      <AdminPageHeader title="Contact et réseaux" description="Comment vous joindre : vos coordonnées et vos réseaux sociaux." />
      <div className="space-y-6">
        <Block id="bloc-section" title="Titre et introduction" description="Le titre de la section Contact et la phrase d'invitation.">
          <SectionTextForm
            idPrefix="contact-section"
            action={updateContactSection}
            titleHint="Recopiez exactement un mot ou un groupe de mots du titre (par exemple « Parlons-en. »)."
            initial={{
              titre_fr: section.titre_fr,
              titre_en: section.titre_en ?? "",
              mot_en_valeur_fr: section.mot_en_valeur_fr ?? "",
              mot_en_valeur_en: section.mot_en_valeur_en ?? "",
              intro_fr: section.intro_fr ?? "",
              intro_en: section.intro_en ?? "",
            }}
          />
        </Block>
        <Block id="bloc-coordonnees" title="Coordonnées" description="Affichées en cartes cliquables dans la section Contact.">
          <CoordonneesForm initial={coordonnees} />
        </Block>
        <Block
          id="bloc-reseaux"
          title="Réseaux sociaux"
          description="Affichés dans la section Contact et dans le pied de page, dans cet ordre. Le nom du réseau est toujours écrit en toutes lettres."
        >
          <ReseauxManager liens={liens} />
        </Block>
      </div>
    </>
  );
}
