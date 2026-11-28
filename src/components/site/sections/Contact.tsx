import { ChevronRight, Download, Mail, MessageCircle } from "lucide-react";
import { ContactForm } from "@/components/site/ContactForm";
import { Reveal } from "@/components/site/Reveal";
import { Section } from "@/components/site/Section";
import { buttonVariants } from "@/components/ui/button";
import { getIcon } from "@/lib/icons";
import { cn } from "@/lib/utils";

export type ContactProps = {
  title: string;
  /** Mot du titre affiché en italique, couleur d'accent */
  highlight?: string;
  intro: string;
  email: string;
  /** Numéro au format international, ex. : "+221772775076" */
  whatsapp: string;
  /** Réseaux sociaux (table « liens_sociaux ») */
  socials: { label: string; url: string; icon: string }[];
  cvUrl?: string;
};

function renderTitle(title: string, highlight?: string) {
  if (!highlight || !title.includes(highlight)) return title;
  const [before, ...rest] = title.split(highlight);
  return (
    <>
      {before}
      <em className="text-highlight">{highlight}</em>
      {rest.join(highlight)}
    </>
  );
}

// "+221772775076" → "+221 77 277 50 76" (lecture plus facile)
function formatPhone(phone: string) {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("221") && digits.length === 12) {
    const n = digits.slice(3);
    return `+221 ${n.slice(0, 2)} ${n.slice(2, 5)} ${n.slice(5, 7)} ${n.slice(7)}`;
  }
  return phone;
}

// Carte de contact cliquable, inspirée de la maquette BioLink
function ContactLink({
  href,
  icon: Icon,
  label,
  value,
  external = false,
}: {
  href: string;
  icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  label: string;
  value: string;
  external?: boolean;
}) {
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="group flex items-center gap-4 rounded-xl border bg-card p-4 text-card-foreground no-underline transition-colors duration-200 hover:border-highlight/50"
    >
      <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-secondary text-highlight">
        <Icon className="size-5" aria-hidden />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm text-muted-foreground">{label}</span>
        <span className="block truncate font-medium">{value}</span>
      </span>
      <ChevronRight
        className="size-5 shrink-0 text-muted-foreground transition-transform duration-200 group-hover:translate-x-0.5"
        aria-hidden
      />
      {external && <span className="sr-only">(s&apos;ouvre dans un nouvel onglet)</span>}
    </a>
  );
}

// Section Contact : coordonnées cliquables + formulaire protégé.
export function Contact({ title, highlight, intro, email, whatsapp, socials, cvUrl }: ContactProps) {
  const whatsappDigits = whatsapp.replace(/\D/g, "");

  return (
    <Section id="contact">
      <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        {/* min-w-0 : la colonne peut rétrécir sur petit écran (l'adresse e-mail longue est alors coupée par « … ») */}
        <div className="min-w-0">
          <Reveal>
            <h2 className="mb-4">{renderTitle(title, highlight)}</h2>
            <p className="mb-8 max-w-prose text-muted-foreground">{intro}</p>
          </Reveal>

          <Reveal delay={80}>
            <ul className="space-y-3">
              <li>
                <ContactLink href={`mailto:${email}`} icon={Mail} label="E-mail" value={email} />
              </li>
              <li>
                <ContactLink
                  href={`https://wa.me/${whatsappDigits}`}
                  icon={MessageCircle}
                  label="WhatsApp"
                  value={formatPhone(whatsapp)}
                  external
                />
              </li>
              {socials.map((social) => (
                <li key={social.url}>
                  <ContactLink
                    href={social.url}
                    icon={getIcon(social.icon)}
                    label={social.label}
                    value={social.url.replace(/^https?:\/\/(www\.)?/, "")}
                    external
                  />
                </li>
              ))}
            </ul>
          </Reveal>

          {cvUrl && (
            <Reveal delay={160}>
              <a
                href={cvUrl}
                download
                className={cn(buttonVariants({ variant: "outline" }), "mt-6 no-underline")}
              >
                <Download data-icon="inline-start" aria-hidden="true" />
                Télécharger mon CV
              </a>
            </Reveal>
          )}
        </div>

        <Reveal delay={120}>
          <div className="rounded-xl border bg-card p-6 text-card-foreground lg:p-8">
            <h3 className="mb-6 text-[1.25rem] lg:text-[1.5rem]">Envoyer un message</h3>
            <ContactForm />
          </div>
        </Reveal>
      </div>
    </Section>
  );
}
