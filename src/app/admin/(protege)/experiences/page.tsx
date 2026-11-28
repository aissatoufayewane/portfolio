import type { Metadata } from "next";
import { ModulePlaceholder } from "@/components/admin/ModulePlaceholder";

export const metadata: Metadata = { title: "Expériences et formations" };

// Page de l'Admin : données lues en direct (session + base), la navigation peut attendre un instant (voulu).
export const instant = false;

// PROVISOIRE (étape 11) : ce module sera construit à l'étape 12
export default function Page() {
  return <ModulePlaceholder href="/admin/experiences" />;
}