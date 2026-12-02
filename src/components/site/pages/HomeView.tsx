import { About } from "@/components/site/sections/About";
import { Certifications } from "@/components/site/sections/Certifications";
import { Contact } from "@/components/site/sections/Contact";
import { Experience } from "@/components/site/sections/Experience";
import { Hero } from "@/components/site/sections/Hero";
import { Projects } from "@/components/site/sections/Projects";
import { Skills } from "@/components/site/sections/Skills";
import {
  getAboutContent,
  getCertificationsContent,
  getContactContent,
  getExperienceContent,
  getHeroContent,
  getProjectsContent,
  getSkillsContent,
} from "@/lib/data/site";
import type { Locale } from "@/lib/i18n";

// Page d'accueil (même composant pour / et /en) : tout le contenu est lu dans Supabase
// (lectures en parallèle et mises en cache), dans la langue demandée.
export async function HomeView({ locale }: { locale: Locale }) {
  const [hero, about, skills, projects, experience, certifications, contact] = await Promise.all([
    getHeroContent(locale),
    getAboutContent(locale),
    getSkillsContent(locale),
    getProjectsContent(locale),
    getExperienceContent(locale),
    getCertificationsContent(locale),
    getContactContent(locale),
  ]);

  return (
    <>
      <Hero {...hero} locale={locale} />
      <About {...about} locale={locale} />
      <Skills {...skills} locale={locale} />
      <Projects {...projects} locale={locale} />
      <Experience {...experience} locale={locale} />
      {/* Affichée seulement si au moins une certification est sélectionnée dans l'Admin */}
      <Certifications {...certifications} locale={locale} />
      <Contact {...contact} locale={locale} />
    </>
  );
}
