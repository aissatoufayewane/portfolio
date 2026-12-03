import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { AdminMobileNav } from "@/components/admin/AdminMobileNav";
import { AdminNavList } from "@/components/admin/AdminNavList";
import { ThemeToggle } from "@/components/site/ThemeToggle";
import { adminHref } from "@/lib/admin-path";

type AdminShellProps = {
  siteName: string;
  unreadMessages: number;
  children: React.ReactNode;
};

// Structure de l'Admin (inspirée de la maquette « ADHD Planner ») :
// menu latéral fixe sur ordinateur, barre du haut avec « Voir le site » et le thème.
export function AdminShell({ siteName, unreadMessages, children }: AdminShellProps) {
  return (
    <div className="flex min-h-screen flex-1">
      {/* Lien d'évitement pour la navigation au clavier */}
      <a
        href="#contenu-admin"
        className="sr-only z-50 rounded-full bg-primary px-6 py-3 text-primary-foreground no-underline focus:not-sr-only focus:fixed focus:top-4 focus:left-4"
      >
        Aller au contenu
      </a>

      {/* Menu latéral : fixe à gauche sur ordinateur */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col overflow-y-auto border-r bg-card px-4 pb-6 text-card-foreground lg:flex">
        <Link href={adminHref()} className="flex h-20 items-center font-heading text-xl text-foreground no-underline">
          {siteName} <span className="ml-1 text-highlight">· Admin</span>
        </Link>
        <AdminNavList unreadMessages={unreadMessages} />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Barre du haut */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b bg-background/80 px-4 backdrop-blur-md sm:px-8 lg:h-20">
          <div className="flex items-center gap-2">
            <AdminMobileNav unreadMessages={unreadMessages} siteName={siteName} />
            <span className="font-heading text-lg lg:hidden">Admin</span>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center gap-2 rounded-full border border-primary px-4 text-sm font-medium text-primary no-underline transition-colors duration-200 hover:bg-secondary"
            >
              <span className="hidden sm:inline">Voir le site</span>
              <ExternalLink className="size-4" aria-hidden="true" />
              <span className="sr-only">
                <span className="sm:hidden">Voir le site </span>(s&apos;ouvre dans un nouvel onglet)
              </span>
            </Link>
            <ThemeToggle />
          </div>
        </header>

        <main id="contenu-admin" className="flex-1 px-4 py-8 sm:px-8 lg:py-10">
          <div className="mx-auto w-full max-w-[1100px]">{children}</div>
        </main>
      </div>
    </div>
  );
}

// Titre commun aux pages de l'Admin
export function AdminPageHeader({ title, description }: { title: React.ReactNode; description?: string }) {
  return (
    <div className="mb-8">
      <h1 className="mb-2 text-[1.75rem] lg:text-[2.25rem]">{title}</h1>
      {description && <p className="max-w-prose text-muted-foreground">{description}</p>}
    </div>
  );
}
