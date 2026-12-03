"use server";

import { redirect } from "next/navigation";
import { adminHref } from "@/lib/admin-path";
import { hasAdminRole } from "@/lib/auth/admin";
import { blockedMessage, loginKey, recordFailure, resetFailures, secondsBlocked } from "@/lib/auth/login-limit";
import { createServerSupabase } from "@/lib/supabase/server";
import { loginSchema } from "@/lib/validations/auth";

export type LoginResult = { ok: false; message: string };

// Message unique : on ne révèle JAMAIS si l'e-mail existe ou si c'est le mot de passe qui est faux
const INVALID = "E-mail ou mot de passe incorrect.";

// Connexion de l'administratrice (exécutée uniquement sur le serveur)
export async function signIn(input: unknown): Promise<LoginResult> {
  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: INVALID };

  // 1. Appareil bloqué (4 échecs récents) : refus immédiat, le mot de passe n'est même pas vérifié
  const key = await loginKey();
  const blocked = await secondsBlocked(key);
  if (blocked > 0) return { ok: false, message: blockedMessage(blocked) };

  const supabase = await createServerSupabase();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  // 2. Échec (ou compte sans le rôle admin) : il compte ; au 4e, blocage de 5 minutes
  const fail = async (): Promise<LoginResult> => {
    const nowBlocked = await recordFailure(key);
    return { ok: false, message: nowBlocked > 0 ? blockedMessage(nowBlocked) : INVALID };
  };

  if (error || !data.user) {
    // Trop de tentatives : Supabase limite aussi automatiquement les essais répétés
    if (error?.status === 429) {
      return { ok: false, message: "Trop de tentatives. Patientez quelques minutes avant de réessayer." };
    }
    return fail();
  }

  // Un compte valide mais SANS le rôle admin n'a rien à faire ici : on le déconnecte aussitôt
  if (!hasAdminRole(data.user)) {
    await supabase.auth.signOut();
    return fail();
  }

  // 3. Connexion réussie : le compteur de cet appareil repart de zéro
  await resetFailures(supabase, key);
  redirect(adminHref());
}

// Déconnexion : supprime la session puis renvoie vers la page de connexion
export async function signOut() {
  const supabase = await createServerSupabase();
  await supabase.auth.signOut();
  redirect(adminHref("/login"));
}
