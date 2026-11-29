import { Reveal } from "@/components/site/Reveal";
import { Section } from "@/components/site/Section";
import { getDictionary, type Dictionary, type Locale } from "@/lib/i18n";

// Champs prévus pour la table « experiences » (REGLES_PROJET.md, section 5)
export type ExperienceItem = {
  title: string;
  organization: string;
  /** Format année-mois, ex. : "2022-09" */
  startDate: string;
  /** Facultative : sans date de fin, l'élément est « en cours » */
  endDate?: string;
  description?: string;
  type: "experience" | "formation";
  order: number;
};

export type ExperienceProps = {
  title: string;
  /** Mot du titre affiché en italique, couleur d'accent */
  highlight?: string;
  items: ExperienceItem[];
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

// "2022-09" → « sept. 2022 » (fonction standard du navigateur et de Node, sans bibliothèque).
// timeZone UTC : évite qu'un décalage horaire fasse basculer la date au mois précédent.
function formatMonth(value: string, locale: string) {
  const [year, month] = value.split("-").map(Number);
  return new Intl.DateTimeFormat(locale, { month: "short", year: "numeric", timeZone: "UTC" }).format(
    new Date(Date.UTC(year, (month || 1) - 1, 1)),
  );
}

// Du plus récent au plus ancien ; à date égale, l'ordre choisi dans l'Admin départage
function byMostRecent(a: ExperienceItem, b: ExperienceItem) {
  return b.startDate.localeCompare(a.startDate) || a.order - b.order;
}

function Timeline({ heading, items, dict }: { heading: string; items: ExperienceItem[]; dict: Dictionary }) {
  const locale = dict.meta.dateLocale;
  if (items.length === 0) return null;
  return (
    <div>
      <h3 className="mb-6">{heading}</h3>
      <ol className="relative ml-2 border-l border-highlight/40">
        {items.map((item, index) => {
          const ongoing = !item.endDate;
          return (
            <li key={`${item.title}-${item.startDate}`} className="relative mb-8 pl-6 last:mb-0">
              <span
                aria-hidden="true"
                className="absolute top-2 -left-[5px] size-2.5 rounded-full bg-highlight"
              />
              <Reveal delay={index * 60}>
                <div className="mb-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                  <p className="text-sm text-highlight">
                    {formatMonth(item.startDate, locale)} –{" "}
                    {item.endDate ? formatMonth(item.endDate, locale) : dict.experience.today}
                  </p>
                  {ongoing && (
                    <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium text-secondary-foreground">
                      {dict.experience.ongoing}
                    </span>
                  )}
                </div>
                <p className="font-medium text-foreground">{item.title}</p>
                <p className="text-sm text-muted-foreground">{item.organization}</p>
                {item.description && (
                  <p className="mt-2 max-w-prose text-sm text-muted-foreground">{item.description}</p>
                )}
              </Reveal>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

// Section Expériences et formations : deux frises, côte à côte sur ordinateur.
export function Experience({ title, highlight, items, locale }: ExperienceProps & { locale: Locale }) {
  const dict = getDictionary(locale);
  const sorted = [...items].sort(byMostRecent);
  const experiences = sorted.filter((item) => item.type === "experience");
  const formations = sorted.filter((item) => item.type === "formation");

  return (
    <Section id="parcours" className="bg-card/50">
      <Reveal>
        <h2 className="mb-10">{renderTitle(title, highlight)}</h2>
      </Reveal>
      <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
        <Timeline heading={dict.experience.experiences} items={experiences} dict={dict} />
        <Timeline heading={dict.experience.formations} items={formations} dict={dict} />
      </div>
    </Section>
  );
}
