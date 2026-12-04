import { Suspense } from "react";
import { redirect } from "next/navigation";
import { LoaderCircle } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { adminHref } from "@/lib/admin-path";
import { hasAdminRole } from "@/lib/auth/admin";
import { getUnreadMessagesCount } from "@/lib/data/admin";
import { getSiteIdentity } from "@/lib/data/site";
import { createServerSupabase } from "@/lib/supabase/server";

// VERROU N°2 : même si le proxy était contourné, chaque page protégée
// revérifie la session ET le rôle admin côté serveur avant d'afficher quoi que ce soit.
// (Le dossier « (protege) » est un groupe de routes : il n'apparaît pas dans l'adresse.)
async function AdminGuard({ children }: { children: React.ReactNode }) {
  // createServerSupabase() appelle connection() : cette partie n'est jamais pré-générée
  const supabase = await createServerSupabase();
  const { data } = await supabase.auth.getClaims();

  if (!hasAdminRole(data?.claims)) {
    redirect(adminHref("/login"));
  }

  const [identity, unreadMessages] = await Promise.all([getSiteIdentity(), getUnreadMessagesCount()]);

  return (
    <AdminShell siteName={identity.name} unreadMessages={unreadMessages}>
      {children}
    </AdminShell>
  );
}

function AdminLoading() {
  return (
    <div role="status" className="flex min-h-screen flex-1 items-center justify-center gap-2 text-muted-foreground">
      <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />
      Chargement…
    </div>
  );
}

// Dans l'Admin, chaque page lit la session et la base EN DIRECT (jamais de cache) :
// la navigation peut donc attendre un court instant, c'est voulu (option officielle de Next.js 16).
export const instant = false;

// La vérification lit les cookies de session : avec Next.js 16 (Cache Components),
// elle doit se faire à l'intérieur d'un <Suspense>.
export default function ProtectedAdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<AdminLoading />}>
      <AdminGuard>{children}</AdminGuard>
    </Suspense>
  );
}
