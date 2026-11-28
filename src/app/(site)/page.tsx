import { About } from "@/components/site/sections/About";
import { Contact } from "@/components/site/sections/Contact";
import { Experience } from "@/components/site/sections/Experience";
import { Hero } from "@/components/site/sections/Hero";
import { Projects } from "@/components/site/sections/Projects";
import { Skills } from "@/components/site/sections/Skills";
// PROVISOIRE : à l'étape 9, ces contenus seront lus dans Supabase
import {
  ABOUT_CONTENT,
  CONTACT_CONTENT,
  EXPERIENCE_CONTENT,
  HERO_CONTENT,
  PROJECTS_CONTENT,
  SKILLS_CONTENT,
} from "@/lib/demo-content";

// Page d'accueil : les sections s'affichent dans l'ordre du brief
export default function HomePage() {
  return (
    <>
      <Hero {...HERO_CONTENT} />
      <About {...ABOUT_CONTENT} />
      <Skills {...SKILLS_CONTENT} />
      <Projects {...PROJECTS_CONTENT} />
      <Experience {...EXPERIENCE_CONTENT} />
      <Contact {...CONTACT_CONTENT} />
    </>
  );
}
