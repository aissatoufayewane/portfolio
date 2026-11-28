import type { Metadata } from "next";
import { ModulePlaceholder } from "@/components/admin/ModulePlaceholder";

export const metadata: Metadata = { title: "Contact et réseaux" };

// PROVISOIRE (étape 11) : ce module sera construit à l'étape 12
export default function Page() {
  return <ModulePlaceholder href="/admin/contact" />;
}