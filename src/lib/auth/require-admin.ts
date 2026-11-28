import { hasAdminRole } from "@/lib/auth/admin";
import { createServerSupabase } from "@/lib/supabase/server";

export class AdminAccessError extends Error {
  constructor() {
    super("Accès refusé.");
    this.name = "AdminAccessError";
  }
}

// VERROU N°4 : appelé au début de CHAQUE Server Action de l'Admin.
// Une Server Action est une adresse publique : n'importe qui pourrait l'appeler sans passer
// par le formulaire. On revérifie donc la session ET le rôle admin avant toute modification.
// Renvoie le client Supabase de l'administratrice (soumis à la RLS, qui vérifie une 5e fois).
export async function requireAdmin() {
  const supabase = await createServerSupabase();
  const { data } = await supabase.auth.getClaims();
  if (!hasAdminRole(data?.claims)) throw new AdminAccessError();
  return supabase;
}
