import type { Metadata } from "next";
import { ProjectView, projectMetadata, projectStaticParams } from "@/components/site/pages/ProjectView";

// Même fonctionnement que la page française (voir app/(fr)/projets/[slug]/page.tsx)
export const instant = false;

export const generateStaticParams = projectStaticParams;

export async function generateMetadata({ params }: PageProps<"/en/projets/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  return projectMetadata(slug, "en");
}

// Étude de cas en anglais
export default async function ProjectPageEn({ params }: PageProps<"/en/projets/[slug]">) {
  const { slug } = await params;
  return <ProjectView slug={slug} locale="en" />;
}
