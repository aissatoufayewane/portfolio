import { Reveal } from "@/components/site/Reveal";
import { Section } from "@/components/site/Section";
import { getIcon } from "@/lib/icons";

export type AboutProps = {
  title: string;
  /** Mot du titre affiché en italique, couleur d'accent */
  highlight?: string;
  presentation: string;
  journey: { label: string; place: string; dates: string }[];
  interests: { label: string; icon: string }[];
  languages: { label: string; level: string }[];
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

// Style commun des cartes « bento » (REGLES_DESIGN.md, section 5)
const CARD = "h-full rounded-xl border bg-card p-6 text-card-foreground";
const CARD_TITLE = "mb-4 text-[1.25rem] lg:text-[1.375rem]";

// Section À propos : présentation, parcours, centres d'intérêt, langues.
// Tout le contenu arrive par les props, pour être branché sur la base à l'étape 9.
export function About({ title, highlight, presentation, journey, interests, languages }: AboutProps) {
  return (
    <Section id="a-propos">
      <Reveal>
        <h2 className="mb-10">{renderTitle(title, highlight)}</h2>
      </Reveal>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Qui je suis : la plus grande carte sur ordinateur */}
        <Reveal className="lg:col-span-2">
          <article className={CARD}>
            <h3 className={CARD_TITLE}>Qui je suis</h3>
            <p className="max-w-prose text-muted-foreground">{presentation}</p>
          </article>
        </Reveal>

        {/* Mon parcours : mini frise verticale */}
        <Reveal className="lg:row-span-2" delay={80}>
          <article className={CARD}>
            <h3 className={CARD_TITLE}>Mon parcours</h3>
            <ol className="relative ml-2 border-l border-highlight/40">
              {journey.map((step) => (
                <li key={step.label} className="relative mb-6 pl-6 last:mb-0">
                  <span
                    aria-hidden="true"
                    className="absolute top-2 -left-[5px] size-2.5 rounded-full bg-highlight"
                  />
                  <p className="font-medium text-foreground">{step.label}</p>
                  <p className="text-sm text-muted-foreground">{step.place}</p>
                  <p className="text-sm text-highlight">{step.dates}</p>
                </li>
              ))}
            </ol>
          </article>
        </Reveal>

        {/* Ce qui m'anime : centres d'intérêt en pastilles */}
        <Reveal delay={160}>
          <article className={CARD}>
            <h3 className={CARD_TITLE}>Ce qui m&apos;anime</h3>
            <ul className="flex flex-wrap gap-2">
              {interests.map((interest) => {
                const Icon = getIcon(interest.icon);
                return (
                  <li
                    key={interest.label}
                    className="inline-flex items-center gap-2 rounded-full bg-secondary px-3 py-1.5 text-sm text-secondary-foreground"
                  >
                    <Icon className="size-4" aria-hidden="true" />
                    {interest.label}
                  </li>
                );
              })}
            </ul>
          </article>
        </Reveal>

        {/* Langues */}
        <Reveal delay={240}>
          <article className={CARD}>
            <h3 className={CARD_TITLE}>Langues</h3>
            <dl className="space-y-3">
              {languages.map((language) => (
                <div key={language.label} className="flex items-baseline justify-between gap-4">
                  <dt className="font-medium">{language.label}</dt>
                  <dd className="text-sm text-muted-foreground">{language.level}</dd>
                </div>
              ))}
            </dl>
          </article>
        </Reveal>
      </div>
    </Section>
  );
}
