"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { type AdminActionResult } from "@/lib/actions/admin/result";
import { adminHref } from "@/lib/admin-path";
import { runAdminAction } from "@/lib/actions/admin/run";
import { AdminAccessError, requireAdmin } from "@/lib/auth/require-admin";
import { createPublicClient } from "@/lib/supabase/public";
import { passwordChangeSchema } from "@/lib/validations/password";

const FAILED: AdminActionResult = { ok: false, message: "Le changement a échoué. Réessayez dans quelques instants." };

// Change le mot de passe de l'administratrice.
// Les mots de passe ne sont jamais écrits dans les journaux ni renvoyés au navigateur.
export async function changePassword(input: unknown): Promise<AdminActionResult> {
  return runAdminAction("mot de passe", async (supabase) => {
    // 1. Revalidation côté serveur (mêmes règles que le formulaire)
    const parsed = passwordChangeSchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false,
        message: "Le nouveau mot de passe ne respecte pas les règles.",
        fieldErrors: z.flattenError(parsed.error).fieldErrors,
      };
    }
    const { actuel, nouveau, deconnecterAutres } = parsed.data;

    // 2. Adresse e-mail du compte connecté (vérifiée auprès de Supabase)
    const { data: userData } = await supabase.auth.getUser();
    const email = userData.user?.email;
    if (!email) return FAILED;

    // 3. Revérification du mot de passe actuel avec un client séparé, sans cookie :
    //    la session de l'Admin n'est pas touchée. La session créée pour la vérification
    //    est aussitôt fermée (« local » : seulement elle, pas les autres appareils).
    const verifier = createPublicClient();
    const { error: verifyError } = await verifier.auth.signInWithPassword({ email, password: actuel });
    if (verifyError) {
      if (verifyError.status === 429) {
        return { ok: false, message: "Trop de tentatives. Patientez quelques minutes avant de réessayer." };
      }
      return { ok: false, message: "Le mot de passe actuel est incorrect.", fieldErrors: { actuel: ["Mot de passe incorrect."] } };
    }
    await verifier.auth.signOut({ scope: "local" });

    // 4. Changement du mot de passe sur la session de l'Admin
    const { error } = await supabase.auth.updateUser({ password: nouveau });
    if (error) {
      // Seul le code d'erreur est journalisé (jamais le mot de passe)
      console.error("[Admin] Changement de mot de passe impossible", error.code ?? error.status);
      if (error.code === "same_password") {
        return { ok: false, message: "Le nouveau mot de passe doit être différent de l'actuel.", fieldErrors: { nouveau: ["Choisissez un mot de passe différent."] } };
      }
      if (error.code === "weak_password") {
        return { ok: false, message: "Ce mot de passe est trop faible. Choisissez-en un plus long.", fieldErrors: { nouveau: ["Mot de passe trop faible."] } };
      }
      if (error.code === "reauthentication_needed") {
        return { ok: false, message: "Par sécurité, déconnectez-vous puis reconnectez-vous avant de changer le mot de passe." };
      }
      return FAILED;
    }

    // 5. Facultatif : ferme les sessions des autres appareils (celle-ci reste ouverte)
    if (deconnecterAutres) await supabase.auth.signOut({ scope: "others" });

    return {
      ok: true,
      message: deconnecterAutres
        ? "Mot de passe changé. Vos autres appareils ont été déconnectés."
        : "Mot de passe changé.",
    };
  });
}

// Déconnecte tous les appareils, y compris celui-ci, puis renvoie vers la page de connexion
export async function signOutEverywhere(): Promise<AdminActionResult> {
  try {
    const supabase = await requireAdmin();
    const { error } = await supabase.auth.signOut({ scope: "global" });
    if (error) {
      console.error("[Admin] Déconnexion globale impossible", error.code ?? error.status);
      return FAILED;
    }
  } catch (error) {
    if (error instanceof AdminAccessError) redirect(adminHref("/login"));
    console.error("[Admin] Erreur inattendue (déconnexion globale)");
    return FAILED;
  }
  redirect(adminHref("/login"));
}
