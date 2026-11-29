import { Reveal } from "@/components/site/Reveal";
import { Section } from "@/components/site/Section";
import { getDictionary, type Locale } from "@/lib/i18n";
import { getIcon } from "@/lib/icons";

// Niveau enregistré dans la base ; le libellé affiché (« Avancé », « Advanced »…) vient du dictionnaire
export type SkillLevel = "avance" | "intermediaire" | "notions";

export type SkillCategory = {
  name: string;
  icon: string;
  order: number;
  skills: { name: string; level?: SkillLevel; order: number }[];
};

export type SkillsProps = {
  title: string;
  /** Mot du titre affiché en italique, couleur d'accent */
  highlight?: string;
  intro: string;
  categories: SkillCategory[];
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

const byOrder = <T extends { order: number }>(a: T, b: T) => a.order - b.order;

// Section Compétences : une carte par catégorie, compétences en pastilles,
// niveau facultatif affiché en texte discret (pas de barres de progression).
export function Skills({ title, highlight, intro, categories, locale }: SkillsProps & { locale: Locale }) {
  const levels = getDictionary(locale).skills.levels;
  return (
    <Section id="competences" className="bg-card/50">
      <Reveal>
        <h2 className="mb-4">{renderTitle(title, highlight)}</h2>
        <p className="mb-10 max-w-prose text-muted-foreground">{intro}</p>
      </Reveal>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {[...categories].sort(byOrder).map((category, index) => {
          const Icon = getIcon(category.icon);
          return (
            <Reveal key={category.name} delay={(index % 3) * 80}>
              <article className="h-full rounded-xl border bg-card p-6 text-card-foreground">
                <div className="mb-4 flex items-center gap-3">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-secondary text-highlight">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <h3 className="text-[1.25rem] lg:text-[1.375rem]">{category.name}</h3>
                </div>
                <ul className="flex flex-wrap gap-2">
                  {[...category.skills].sort(byOrder).map((skill) => (
                    <li
                      key={skill.name}
                      className="inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm"
                    >
                      {skill.name}
                      {skill.level && (
                        <span className="text-xs text-muted-foreground">· {levels[skill.level]}</span>
                      )}
                    </li>
                  ))}
                </ul>
              </article>
            </Reveal>
          );
        })}
      </div>
    </Section>
  );
}
