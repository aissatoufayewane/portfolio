import type { Metadata } from "next";
import { NotFoundView } from "@/components/site/pages/NotFoundView";

export const metadata: Metadata = { title: "Page introuvable" };

// 404 du site français (projet inconnu ou masqué)
export default function NotFound() {
  return <NotFoundView locale="fr" />;
}
