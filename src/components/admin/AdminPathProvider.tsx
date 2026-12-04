"use client";

import { createContext, useCallback, useContext } from "react";
import { joinAdminPath } from "@/lib/admin-path";

// Transmet l'adresse publique de l'Admin (ADMIN_PATH, lue sur le serveur) aux composants du navigateur
const AdminBaseContext = createContext("/admin");

export function AdminPathProvider({ base, children }: { base: string; children: React.ReactNode }) {
  return <AdminBaseContext.Provider value={base}>{children}</AdminBaseContext.Provider>;
}

// Dans un composant du navigateur : const href = useAdminHref(); href("/messages")
export function useAdminHref() {
  const base = useContext(AdminBaseContext);
  return useCallback((path = "") => joinAdminPath(base, path), [base]);
}
