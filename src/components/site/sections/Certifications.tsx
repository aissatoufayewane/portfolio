import { Award, ExternalLink, FileText, ShieldCheck } from "lucide-react";
import { Reveal } from "@/components/site/Reveal";
import { Section } from "@/components/site/Section";
import { getDictionary, type Locale } from "@/lib/i18n";

export type CertificationItem = {
  id: number;
  title: string;
  issuer: string;
  /** Date d'obtention, format AAAA-MM-JJ */
  date: string;
  verifyUrl?: string;
  /** Présent seulement si l'attestation a été rendue consultable dans l'Admin */
  certificateUrl?: string;
};

export type CertificationsProps = {
  title: string;
  highlight?: string;
  intro?: string;
  items: CertificationItem[];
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

// « 2026-03-15 » → « mars 2026 » / « March 2026 »
function formatMonth(value: string, locale: string) {
  return new Intl.DateTimeFormat(locale, { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${value}T12:00:00Z`));
}

// Section Certifications : cartes (titre, organisme, date), lien de vérification et attestation si autorisés.
// Rien n'est affiché si aucune certification n'est sélectionnée dans l'Admin.
export function Certifications({ title, highlight, intro, items, locale }: CertificationsProps & { locale: Locale }) {
  if (items.length === 0) return null;
  const dict = getDictionary(locale);
  const t = dict.certifications;

  return (
    <Section id="certifications">
      <Reveal>
        <h2 className="mb-4">{renderTitle(title, highlight)}</h2>
        {intro && <p className="mb-10 max-w-prose text-muted-foreground">{intro}</p>}
      </Reveal>
      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item, index) => (
          <li key={item.id}>
            <Reveal delay={(index % 3) * 80} className="h-full">
              <article className="flex h-full flex-col rounded-2xl border bg-card p-6 text-card-foreground">
                <span className="mb-4 flex size-11 items-center justify-center rounded-full bg-secondary text-highlight">
                  <Award className="size-5" aria-hidden="true" />
                </span>
                <p className="mb-1 text-[0.8125rem] font-medium tracking-[0.08em] text-highlight uppercase">{item.issuer}</p>
                <h3 className="mb-2 text-[1.125rem] lg:text-[1.25rem]">{item.title}</h3>
                <p className="mb-5 text-sm text-muted-foreground">
                  {t.obtained} <time dateTime={item.date}>{formatMonth(item.date, dict.meta.dateLocale)}</time>
                </p>
                {(item.verifyUrl || item.certificateUrl) && (
                  <div className="mt-auto flex flex-wrap gap-x-5 gap-y-1 text-sm">
                    {item.verifyUrl && (
                      <a
                        href={item.verifyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-11 items-center gap-1.5 font-medium hover:underline"
                      >
                        <ShieldCheck className="size-4" aria-hidden="true" />
                        {t.verify}
                        <ExternalLink className="size-3.5" aria-hidden="true" />
                        <span className="sr-only">
                          {" "}
                          « {item.title} » {dict.common.newTab}
                        </span>
                      </a>
                    )}
                    {item.certificateUrl && (
                      <a
                        href={item.certificateUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-11 items-center gap-1.5 font-medium hover:underline"
                      >
                        <FileText className="size-4" aria-hidden="true" />
                        {t.certificate}
                        <span className="sr-only">
                          {" "}
                          « {item.title} » {dict.common.newTab}
                        </span>
                      </a>
                    )}
                  </div>
                )}
              </article>
            </Reveal>
          </li>
        ))}
      </ul>
    </Section>
  );
}
