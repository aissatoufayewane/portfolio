import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { signOut } from "@/lib/actions/auth";
import { getSiteIdentity } from "@/lib/data/site";

export const metadata: Metadata = {
  title: "Tableau de bord",
};

// Accueil provisoire de l'Admin (étape 10) : le vrai tableau de bord arrive à l'étape 11
export default async function AdminHomePage() {
  const { name } = await getSiteIdentity();
  const firstName = name.split(" ")[0];

  return (
    <main id="contenu" className="flex flex-1 items-center justify-center px-4 py-16">
      <div className="w-full max-w-lg rounded-xl border bg-card p-6 text-center text-card-foreground sm:p-10">
        <h1 className="mb-4 text-[2rem] lg:text-[2.5rem]">
          Bonjour <em className="text-highlight">{firstName}</em>
        </h1>
        <p className="mb-8 text-muted-foreground">
          Vous êtes connectée à l&apos;espace d&apos;administration. Le tableau de bord complet arrive à la prochaine étape.
        </p>
        <div className="flex flex-wrap justify-center gap-4">
          <Link href="/" className="inline-flex h-11 items-center gap-2 rounded-full border border-primary px-6 text-sm font-medium text-primary no-underline hover:bg-secondary">
            Voir le site
            <ExternalLink className="size-4" aria-hidden="true" />
          </Link>
          <form action={signOut}>
            <Button type="submit">
              <LogOut data-icon="inline-start" aria-hidden="true" />
              Se déconnecter
            </Button>
          </form>
        </div>
      </div>
    </main>
  );
}
