"use client";

import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";

// Le thème est porté par la classe .dark sur <html> : on « s'abonne » à ses changements
function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => observer.disconnect();
}

const getIsDark = () => document.documentElement.classList.contains("dark");
const getServerIsDark = () => false;

// Bouton qui bascule entre le mode clair et le mode sombre, et mémorise le choix
// (L'Admin, toujours en français, utilise les libellés par défaut.)
const DEFAULT_LABELS = { toLight: "Activer le mode clair", toDark: "Activer le mode sombre" };

export function ThemeToggle({ labels = DEFAULT_LABELS }: { labels?: { toLight: string; toDark: string } }) {
  const isDark = useSyncExternalStore(subscribe, getIsDark, getServerIsDark);

  function toggleTheme() {
    const next = !isDark;
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("theme", next ? "dark" : "light");
    } catch {
      // Stockage indisponible (navigation privée) : le choix ne sera pas mémorisé
    }
  }

  return (
    <Button
      variant="outline"
      size="icon"
      onClick={toggleTheme}
      aria-label={isDark ? labels.toLight : labels.toDark}
    >
      {isDark ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
    </Button>
  );
}
