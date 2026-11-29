import { Reveal } from "@/components/site/Reveal";
import { Section } from "@/components/site/Section";
import { getDictionary, type Locale } from "@/lib/i18n";
import { getIcon } from "@/lib/icons";

export type AboutProps = {
  title: string;
  /** Mot du titre affiché en italique, couleur d'accent */
  highlight?: string;
  presentation: string;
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

// Section À propos : présentation, centres d'intérêt, langues.
// Tout le contenu arrive par les props, pour être branché sur la base à l'étape 9.
export function About({ title, highlight, presentation, interests, languages, locale }: AboutProps & { locale: Locale }) {
  const dict = getDictionary(locale);
  return (
    <Section id="a-propos">
      <Reveal>
        <h2 className="mb-10">{renderTitle(title, highlight)}</h2>
      </Reveal>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Qui je suis : la plus grande carte, sur 2 colonnes et 2 rangées sur ordinateur.
            Le parcours détaillé est dans la section « Mon parcours » (Experience.tsx). */}
        <Reveal className="lg:col-span-2 lg:row-span-2">
          <article className={CARD}>
            <h3 className={CARD_TITLE}>{dict.about.whoIAm}</h3>
            <p className="max-w-prose text-muted-foreground">{presentation}</p>
          </article>
        </Reveal>

        {/* Ce qui m'anime : centres d'intérêt en pastilles */}
        <Reveal delay={80}>
          <article className={CARD}>
            <h3 className={CARD_TITLE}>{dict.about.drives}</h3>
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
        <Reveal delay={160}>
          <article className={CARD}>
            <h3 className={CARD_TITLE}>{dict.about.languages}</h3>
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
