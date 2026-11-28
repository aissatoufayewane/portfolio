import type { Metadata } from "next";
import { AdminPageHeader } from "@/components/admin/AdminShell";
import { SecurityManager } from "@/components/admin/security/SecurityManager";
import { createServerSupabase } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Sécurité" };

// Page de l'Admin : données lues en direct (session + base), la navigation peut attendre un instant (voulu).
export const instant = false;

const fullDate = new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeStyle: "short", timeZone: "Africa/Dakar" });

// Module Sécurité : compte, changement du mot de passe, déconnexion de tous les appareils
export default async function SecuriteAdminPage() {
  const supabase = await createServerSupabase();
  // getUser() interroge Supabase : les informations du compte sont vérifiées, pas seulement lues dans le cookie
  const { data } = await supabase.auth.getUser();
  const lastSignIn = data.user?.last_sign_in_at;

  return (
    <>
      <AdminPageHeader title="Sécurité" description="Votre compte, votre mot de passe et vos appareils connectés." />
      <SecurityManager email={data.user?.email ?? ""} lastSignIn={lastSignIn ? fullDate.format(new Date(lastSignIn)) : null} />
    </>
  );
}
