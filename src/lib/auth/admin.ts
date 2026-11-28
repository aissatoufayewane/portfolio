// Le rôle « admin » est stocké dans app_metadata, que l'utilisatrice ne peut pas modifier elle-même
// (seul le tableau de bord / le serveur Supabase le peut). C'est ce même rôle que vérifient les règles RLS.
export function hasAdminRole(claims: unknown): boolean {
  const appMetadata = (claims as { app_metadata?: { role?: unknown } } | null | undefined)?.app_metadata;
  return appMetadata?.role === "admin";
}
