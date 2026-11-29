import type { Metadata } from "next";
import { RootDocument } from "@/components/RootDocument";
import { SiteShell } from "@/components/site/SiteShell";
import { buildSiteMetadata } from "@/lib/seo";

// Site en ANGLAIS (adresses préfixées : /en, /en/projets/…).
// Mêmes composants que le français : seule la langue change.
export async function generateMetadata(): Promise<Metadata> {
  return buildSiteMetadata("en");
}

export default function EnglishLayout({ children }: { children: React.ReactNode }) {
  return (
    <RootDocument lang="en">
      <SiteShell locale="en">{children}</SiteShell>
    </RootDocument>
  );
}
