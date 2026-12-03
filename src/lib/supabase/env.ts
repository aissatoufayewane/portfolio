// Lecture des variables d'environnement Supabase (jamais de clé écrite dans le code).
// Si une variable manque, on s'arrête avec un message clair plutôt qu'une erreur obscure.
export function getSupabaseEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    throw new Error(
      "Variables Supabase manquantes : renseignez NEXT_PUBLIC_SUPABASE_URL et NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY dans .env.local (en local) ou dans les réglages de l'hébergeur, Vercel ou Render (en ligne).",
    );
  }
  return { url, key };
}
