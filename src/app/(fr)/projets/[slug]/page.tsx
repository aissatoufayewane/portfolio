import type { Metadata } from "next";
import { ProjectView, projectMetadata, projectStaticParams } from "@/components/site/pages/ProjectView";

// On vérifie le projet AVANT d'envoyer la page, pour renvoyer un vrai code 404
// si le projet est inconnu ou masqué. Cette page peut donc attendre un court instant
// lors de la navigation (option officielle de Next.js 16 pour ce cas).
export const instant = false;
// Note : en production, la toute première visite d'une adresse inconnue peut renvoyer un code 200
// avec la page 404 et la balise « noindex » (fonctionnement documenté de Next.js 16 avec Cache Components).
// Le contenu d'un projet masqué n'est jamais envoyé.

export const generateStaticParams = projectStaticParams;

export async function generateMetadata({ params }: PageProps<"/projets/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  return projectMetadata(slug, "fr");
}

// Étude de cas en français
export default async function ProjectPage({ params }: PageProps<"/projets/[slug]">) {
  const { slug } = await params;
  return <ProjectView slug={slug} locale="fr" />;
}
