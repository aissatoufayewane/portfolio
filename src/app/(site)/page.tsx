import { ProjectCard, type ProjectCardProps } from "@/components/site/ProjectCard";
import { Section } from "@/components/site/Section";
import { About, type AboutProps } from "@/components/site/sections/About";
import { Hero, type HeroProps } from "@/components/site/sections/Hero";
import { Skills, type SkillsProps } from "@/components/site/sections/Skills";

// Petit utilitaire provisoire : transforme une liste de noms en compétences ordonnées
const toSkills = (names: string[]) => names.map((name, index) => ({ name, order: index + 1 }));

// PROVISOIRE : ce contenu viendra de la table « competences » (module Compétences de l'Admin)
const SKILLS_CONTENT: SkillsProps = {
  title: "Mes compétences",
  highlight: "compétences",
  intro: "Une palette de compétences complémentaires pour mener un projet digital de bout en bout.",
  categories: [
    {
      name: "Gestion de projet",
      icon: "target",
      order: 1,
      skills: toSkills([
        "Cadrage et cahier des charges",
        "Planification et suivi",
        "Méthode Scrum",
        "Recettage",
        "Veille et benchmark",
      ]),
    },
    {
      name: "Création web",
      icon: "code",
      order: 2,
      skills: toSkills([
        "Sites vitrines",
        "Sites e-commerce",
        "WordPress",
        "Lovable",
        "Claude (IA)",
        "Vibe coding",
      ]),
    },
    {
      name: "Design UI/UX",
      icon: "layout-dashboard",
      order: 3,
      skills: toSkills([
        "Recherche utilisateur et personas",
        "Parcours utilisateur",
        "Wireframes et prototypes",
        "Figma (Auto Layout, composants)",
        "Balsamiq",
      ]),
    },
    {
      name: "Design graphique",
      icon: "palette",
      order: 4,
      skills: toSkills(["Logos et chartes graphiques", "Illustrator", "Photoshop", "Moodboards (Milanote)"]),
    },
    {
      name: "Création audiovisuelle",
      icon: "video",
      order: 5,
      skills: toSkills([
        "Scénario et storyboard",
        "Tournage",
        "Montage (Premiere Pro, DaVinci Resolve, Filmora)",
      ]),
    },
    {
      name: "Outils collaboratifs",
      icon: "users",
      order: 6,
      skills: toSkills(["Trello", "Notion", "Slack", "Google Workspace"]),
    },
  ],
};

// PROVISOIRE : ce contenu viendra de la base (profil, parcours, centres d'intérêt), via l'Admin
const ABOUT_CONTENT: AboutProps = {
  title: "À propos de moi",
  highlight: "moi",
  presentation:
    "Référente digitale en formation à Orange Digital Center, je fais le lien entre les besoins des entreprises et les solutions numériques. Mon atout : une double culture, technique grâce à ma formation en réseaux et télécommunications, et humaine grâce à plusieurs années de relation client. Je structure les projets, je conçois des interfaces et je crée des contenus audiovisuels, toujours à l'écoute des utilisateurs.",
  journey: [
    { label: "Réseaux et télécommunications", place: "Licence et Master, ISI Dakar", dates: "2012 – 2017" },
    { label: "Conseillère commerciale", place: "Sonatel", dates: "2018 – 2020" },
    { label: "Conseillère support client", place: "Wave Digital Finance", dates: "2022 – 2026" },
    { label: "Référente digitale", place: "Orange Digital Center", dates: "2026" },
  ],
  interests: [
    { label: "Inclusion numérique", icon: "globe" },
    { label: "Mentorat et formation continue", icon: "graduation-cap" },
    { label: "Leadership collaboratif", icon: "users" },
    { label: "Lecture", icon: "book-open" },
    { label: "Sports collectifs", icon: "volleyball" },
  ],
  languages: [
    { label: "Français", level: "Courant" },
    { label: "Anglais", level: "Intermédiaire" },
  ],
};

// PROVISOIRE : ce contenu viendra de la table « profil » (module Profil et Hero de l'Admin)
const HERO_CONTENT: HeroProps = {
  name: "Aissatou FAYE",
  title: "Référente digitale",
  tagline: "Je transforme les besoins des entreprises en expériences digitales claires et engageantes.",
  highlight: "digitales",
  intro:
    "Je m'appelle Aissatou FAYE. J'allie gestion de projet, design UI/UX et création audiovisuelle pour accompagner les entreprises dans leurs projets digitaux.",
  photoAlt: "Portrait d'Aissatou FAYE",
};

// PAGE DE DÉMONSTRATION PROVISOIRE (étape 5) : montre la mise en page et les cartes projet.
// Les vraies sections (Hero, À propos…) arrivent à l'étape 6, et les projets viendront de la base (étape 9).
const DEMO_PROJECTS: ProjectCardProps[] = [
  {
    title: "Clip Birima",
    domain: "Audiovisuel",
    description: "Scénario, storyboard, coordination du tournage et postproduction d'un clip musical.",
    tools: ["Premiere Pro", "DaVinci Resolve"],
    href: "#",
    imageAlt: "Image du projet Clip Birima (provisoire)",
    externalUrl: "#",
    externalLabel: "Voir la vidéo",
  },
  {
    title: "JOJ Dakar 2026",
    domain: "Identité visuelle",
    description: "Logo, mascotte, charte graphique et déclinaisons print et digitales.",
    tools: ["Illustrator", "Photoshop", "Milanote"],
    href: "#",
    imageAlt: "Image du projet JOJ Dakar 2026 (provisoire)",
  },
  {
    title: "DakarLoisirs",
    domain: "UX/UI mobile",
    description: "Recherche utilisateur, parcours et refonte d'une application de loisirs.",
    tools: ["Figma", "Balsamiq"],
    href: "#",
    imageAlt: "Image du projet DakarLoisirs (provisoire)",
  },
];

export default function HomePage() {
  return (
    <>
      <Hero {...HERO_CONTENT} />
      <About {...ABOUT_CONTENT} />
      <Skills {...SKILLS_CONTENT} />

      <Section id="projets">
        <h2 className="mb-10">Projets sélectionnés</h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {DEMO_PROJECTS.map((project) => (
            <ProjectCard key={project.title} {...project} />
          ))}
        </div>
      </Section>
    </>
  );
}
