import type { Metadata } from "next";
import { RootDocument } from "@/components/RootDocument";
import { SiteShell } from "@/components/site/SiteShell";
import { buildSiteMetadata } from "@/lib/seo";

// Site en FRANÇAIS (langue par défaut, adresses sans préfixe : /, /projets/…).
// (fr) est un « groupe de routes » : il n'apparaît pas dans l'adresse.
export async function generateMetadata(): Promise<Metadata> {
  return buildSiteMetadata("fr");
}

export default function FrenchLayout({ children }: { children: React.ReactNode }) {
  return (
    <RootDocument lang="fr">
      <SiteShell locale="fr">{children}</SiteShell>
    </RootDocument>
  );
}
