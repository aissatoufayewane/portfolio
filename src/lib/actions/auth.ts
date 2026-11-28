"use server";

import { redirect } from "next/navigation";
import { hasAdminRole } from "@/lib/auth/admin";
import { createServerSupabase } from "@/lib/supabase/server";
import { loginSchema } from "@/lib/validations/auth";

export type LoginResult = { ok: false; message: string };

// Message unique : on ne révèle JAMAIS si l'e-mail existe ou si c'est le mot de passe qui est faux
const INVALID = "E-mail ou mot de passe incorrect.";

// Connexion de l'administratrice (exécutée uniquement sur le serveur)
export async function signIn(input: unknown): Promise<LoginResult> {
  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: INVALID };

  const supabase = await createServerSupabase();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error || !data.user) {
    // Trop de tentatives : Supabase limite automatiquement les essais répétés
    if (error?.status === 429) {
      return { ok: false, message: "Trop de tentatives. Patientez quelques minutes avant de réessayer." };
    }
    return { ok: false, message: INVALID };
  }

  // Un compte valide mais SANS le rôle admin n'a rien à faire ici : on le déconnecte aussitôt
  if (!hasAdminRole(data.user)) {
    await supabase.auth.signOut();
    return { ok: false, message: INVALID };
  }

  redirect("/admin");
}

// Déconnexion : supprime la session puis renvoie vers la page de connexion
export async function signOut() {
  const supabase = await createServerSupabase();
  await supabase.auth.signOut();
  redirect("/admin/login");
}
