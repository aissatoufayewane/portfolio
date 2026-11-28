import { ProjectCard, type ProjectCardProps } from "@/components/site/ProjectCard";
import { Section } from "@/components/site/Section";
import { Hero, type HeroProps } from "@/components/site/sections/Hero";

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

      <Section id="projets" className="bg-card/40">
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
