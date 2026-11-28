import Link from "next/link";
import { ArrowLeft, Construction } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/AdminShell";
import { getAdminNavItem } from "@/components/admin/admin-nav";

// Page provisoire d'un module de l'Admin (étape 11) : remplacée module par module à l'étape 12
export function ModulePlaceholder({ href }: { href: string }) {
  const item = getAdminNavItem(href);
  const Icon = item?.icon ?? Construction;

  return (
    <>
      <AdminPageHeader title={item?.label ?? "Module"} description={item?.description} />
      <div className="flex flex-col items-center rounded-xl border border-dashed bg-card px-6 py-16 text-center text-card-foreground">
        <span className="mb-4 flex size-14 items-center justify-center rounded-full bg-secondary text-highlight">
          <Icon className="size-7" aria-hidden="true" />
        </span>
        <h2 className="mb-2 text-[1.25rem] lg:text-[1.5rem]">
          Module en <em className="text-highlight">construction</em>
        </h2>
        <p className="mb-6 max-w-prose text-sm text-muted-foreground">
          Ce module sera disponible à la prochaine étape. Vous pourrez alors modifier ce contenu sans toucher au code.
        </p>
        <Link href="/admin" className="inline-flex items-center gap-1 text-sm font-medium hover:underline">
          <ArrowLeft className="size-4" aria-hidden="true" />
          Retour au tableau de bord
        </Link>
      </div>
    </>
  );
}
