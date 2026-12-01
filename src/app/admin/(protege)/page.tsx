import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BriefcaseBusiness,
  FileUp,
  FolderKanban,
  Inbox,
  Plus,
  Sparkles,
  TriangleAlert,
  UserRound,
  Users,
  type LucideIcon,
} from "lucide-react";
import { AdminPageHeader } from "@/components/admin/AdminShell";
import { VisitsChart } from "@/components/admin/dashboard/VisitsChart";
import { getDashboardStats, getMaintenanceForAdmin, getVisitStats } from "@/lib/data/admin";
import { getSiteIdentity } from "@/lib/data/site";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Tableau de bord",
};

// Page de l'Admin : données lues en direct (session + base), la navigation peut attendre un instant (voulu).
export const instant = false;

function StatCard({
  label,
  value,
  detail,
  icon: Icon,
  href,
}: {
  label: string;
  value: number;
  detail?: string;
  icon: LucideIcon;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="group flex flex-col rounded-xl border bg-card p-5 text-card-foreground no-underline transition-colors duration-200 hover:border-highlight/50"
    >
      <span className="mb-4 flex items-center justify-between text-sm text-muted-foreground">
        {label}
        <span className="flex size-9 items-center justify-center rounded-full bg-secondary text-highlight">
          <Icon className="size-4" aria-hidden="true" />
        </span>
      </span>
      <span className="font-heading text-4xl text-foreground">{value}</span>
      {detail && <span className="mt-1 text-sm text-muted-foreground">{detail}</span>}
    </Link>
  );
}

const SHORTCUTS = [
  { href: "/admin/projets", label: "Ajouter un projet", icon: Plus },
  { href: "/admin/profil", label: "Modifier mon profil", icon: UserRound },
  { href: "/admin/cv", label: "Remplacer mon CV", icon: FileUp },
];

// Format de date lisible : « 28 nov. 2026, 14:05 » (heure de Dakar)
const formatDate = (value: string) =>
  new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Dakar" }).format(
    new Date(value),
  );

// Accueil de l'Admin : chiffres clés, derniers messages et raccourcis.
// Données lues avec la session admin, sans cache : toujours l'état exact de la base.
export default async function AdminDashboardPage() {
  const [stats, identity, visits, maintenance] = await Promise.all([
    getDashboardStats(),
    getSiteIdentity(),
    getVisitStats(),
    getMaintenanceForAdmin(),
  ]);
  const firstName = identity.name.split(" ")[0];

  return (
    <>
      <AdminPageHeader
        title={
          <>
            Bonjour <em className="text-highlight">{firstName}</em>
          </>
        }
        description="Voici l'état de votre portfolio. Tout ce qui est visible sur le site se modifie depuis ce menu."
      />

      {/* Rappel bien visible quand le site est fermé aux visiteurs */}
      {maintenance?.active && (
        <Link
          href="/admin/maintenance"
          className="mb-6 flex items-center gap-3 rounded-xl border border-warning/50 bg-warning/10 p-4 text-sm font-medium text-foreground no-underline hover:border-warning"
        >
          <TriangleAlert className="size-5 shrink-0 text-warning" aria-hidden="true" />
          Le site est en maintenance : les visiteurs voient la page de maintenance. Cliquez ici pour la désactiver.
        </Link>
      )}

      {/* Visiteurs (compteur anonyme) */}
      <section aria-labelledby="titre-visiteurs" className="mb-6 rounded-xl border bg-card p-6 text-card-foreground">
        <div className="mb-5 flex items-center justify-between gap-4">
          <h2 id="titre-visiteurs" className="text-[1.25rem] lg:text-[1.5rem]">
            Visiteurs
          </h2>
          <span className="flex size-9 items-center justify-center rounded-full bg-secondary text-highlight">
            <Users className="size-4" aria-hidden="true" />
          </span>
        </div>
        {visits ? (
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
            <dl className="grid grid-cols-2 gap-x-4 gap-y-5">
              {[
                { label: "Aujourd'hui", value: visits.today },
                { label: "7 derniers jours", value: visits.last7 },
                { label: "30 derniers jours", value: visits.last30 },
                { label: "Depuis le début", value: visits.total },
              ].map(({ label, value }) => (
                <div key={label}>
                  <dt className="text-sm text-muted-foreground">{label}</dt>
                  <dd className="font-heading text-3xl text-foreground tabular-nums">{value}</dd>
                </div>
              ))}
              <p className="col-span-2 text-xs text-muted-foreground">
                {visits.totalPageViews} pages vues au total. Un visiteur est compté une fois par jour ; vos propres visites
                (connectée à l&apos;Admin) et les robots ne sont pas comptés.
              </p>
            </dl>
            <VisitsChart series={visits.series} />
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            Le compteur n&apos;est pas encore actif : le fichier SQL de mise à jour doit d&apos;abord être exécuté dans Supabase.
          </p>
        )}
      </section>

      <section aria-labelledby="titre-chiffres" className="mb-10">
        <h2 id="titre-chiffres" className="sr-only">
          Chiffres clés
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Projets publiés"
            value={stats.publishedProjects}
            detail={`${stats.hiddenProjects} masqué${stats.hiddenProjects > 1 ? "s" : ""}`}
            icon={FolderKanban}
            href="/admin/projets"
          />
          <StatCard
            label="Messages non lus"
            value={stats.unreadMessages}
            detail={`${stats.totalMessages} au total`}
            icon={Inbox}
            href="/admin/messages"
          />
          <StatCard label="Compétences" value={stats.skills} icon={Sparkles} href="/admin/competences" />
          <StatCard
            label="Expériences et formations"
            value={stats.experiences}
            icon={BriefcaseBusiness}
            href="/admin/experiences"
          />
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <section aria-labelledby="titre-messages" className="rounded-xl border bg-card p-6 text-card-foreground">
          <div className="mb-4 flex items-center justify-between gap-4">
            <h2 id="titre-messages" className="text-[1.25rem] lg:text-[1.5rem]">
              Derniers messages
            </h2>
            <Link href="/admin/messages" className="inline-flex items-center gap-1 text-sm font-medium hover:underline">
              Voir tous les messages
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
          {stats.latestMessages.length === 0 ? (
            <p className="text-sm text-muted-foreground">Aucun message pour l&apos;instant.</p>
          ) : (
            <ul className="divide-y">
              {stats.latestMessages.map((message) => (
                <li key={message.id} className="py-3 first:pt-0 last:pb-0">
                  <div className="mb-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span className="font-medium">{message.nom}</span>
                    {!message.lu && (
                      <span className="rounded-full bg-primary px-2 py-0.5 text-xs font-medium text-primary-foreground">
                        Non lu
                      </span>
                    )}
                    <span className="text-xs text-muted-foreground">{formatDate(message.envoye_le)}</span>
                  </div>
                  <p className="line-clamp-2 text-sm text-muted-foreground">{message.message}</p>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="titre-raccourcis" className="rounded-xl border bg-card p-6 text-card-foreground">
          <h2 id="titre-raccourcis" className="mb-4 text-[1.25rem] lg:text-[1.5rem]">
            Raccourcis
          </h2>
          <ul className="space-y-2">
            {SHORTCUTS.map(({ href, label, icon: Icon }) => (
              <li key={href}>
                <Link
                  href={href}
                  className={cn(
                    "flex min-h-11 items-center gap-3 rounded-lg border px-4 text-sm font-medium text-foreground no-underline transition-colors duration-200 hover:border-highlight/50 hover:bg-secondary/50",
                  )}
                >
                  <Icon className="size-4 text-highlight" aria-hidden="true" />
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
