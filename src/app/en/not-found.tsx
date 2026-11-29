import type { Metadata } from "next";
import { NotFoundView } from "@/components/site/pages/NotFoundView";

export const metadata: Metadata = { title: "Page not found" };

// 404 du site anglais (projet inconnu ou masqué)
export default function NotFoundEn() {
  return <NotFoundView locale="en" />;
}
