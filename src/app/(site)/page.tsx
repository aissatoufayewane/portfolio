import { About } from "@/components/site/sections/About";
import { Contact } from "@/components/site/sections/Contact";
import { Experience } from "@/components/site/sections/Experience";
import { Hero } from "@/components/site/sections/Hero";
import { Projects } from "@/components/site/sections/Projects";
import { Skills } from "@/components/site/sections/Skills";
import {
  getAboutContent,
  getContactContent,
  getExperienceContent,
  getHeroContent,
  getProjectsContent,
  getSkillsContent,
} from "@/lib/data/site";

// Page d'accueil : tout le contenu est lu dans Supabase (lectures en parallèle et mises en cache)
export default async function HomePage() {
  const [hero, about, skills, projects, experience, contact] = await Promise.all([
    getHeroContent(),
    getAboutContent(),
    getSkillsContent(),
    getProjectsContent(),
    getExperienceContent(),
    getContactContent(),
  ]);

  return (
    <>
      <Hero {...hero} />
      <About {...about} />
      <Skills {...skills} />
      <Projects {...projects} />
      <Experience {...experience} />
      <Contact {...contact} />
    </>
  );
}
