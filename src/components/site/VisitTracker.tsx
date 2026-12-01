"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { recordVisit } from "@/lib/actions/visits";

const STORAGE_KEY = "visite-anonyme";

// Identifiant anonyme du jour : tiré au hasard, gardé dans ce navigateur jusqu'à minuit (heure universelle),
// puis remplacé. Il ne permet pas de savoir qui est le visiteur, ni de le suivre d'un jour à l'autre.
function getDailyVisitorId(): string {
  const today = new Date().toISOString().slice(0, 10);
  try {
    const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "null") as { jour?: string; id?: string } | null;
    if (saved?.jour === today && saved.id) return saved.id;
    const id = crypto.randomUUID();
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ jour: today, id }));
    return id;
  } catch {
    // Stockage bloqué (navigation privée stricte…) : identifiant valable pour cette page seulement
    return crypto.randomUUID();
  }
}

// Compteur de visites : n'affiche rien, envoie seulement « page vue » au serveur à chaque changement de page
export function VisitTracker() {
  const pathname = usePathname();

  useEffect(() => {
    // Navigateurs pilotés par des robots ou des outils de test : non comptés
    if (navigator.webdriver) return;
    const path = pathname.replace(/\/index$/, "") || "/";
    void recordVisit(getDailyVisitorId(), path);
  }, [pathname]);

  return null;
}
