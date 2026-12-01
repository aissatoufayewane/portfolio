"use client";

import { useState } from "react";

type Point = { day: string; visitors: number; pageViews: number };

const formatDay = (day: string, style: "short" | "long") =>
  new Intl.DateTimeFormat("fr-FR", {
    weekday: style === "long" ? "long" : undefined,
    day: "numeric",
    month: style === "long" ? "long" : "short",
    timeZone: "UTC",
  }).format(new Date(`${day}T12:00:00Z`));

// Petit graphique en colonnes : visiteurs par jour sur 30 jours (une seule série, couleur d'accent).
// Survol d'une colonne = détail du jour ; tableau équivalent pour les lecteurs d'écran et le clavier.
export function VisitsChart({ series }: { series: Point[] }) {
  const [active, setActive] = useState<number | null>(null);
  const max = Math.max(1, ...series.map((point) => point.visitors));
  // Graduation haute arrondie (1, 2, 5, 10, 20…) pour une échelle lisible
  const top = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000].find((step) => step >= max) ?? max;
  const shown = active ?? series.length - 1;
  const current = series[shown];

  return (
    <div>
      {/* Détail du jour survolé (aujourd'hui par défaut) */}
      <p className="mb-3 min-h-6 text-sm" aria-live="polite">
        <span className="font-medium text-foreground">{formatDay(current.day, "long")}</span>
        <span className="text-muted-foreground">
          {" "}
          · {current.visitors} visiteur{current.visitors > 1 ? "s" : ""} · {current.pageViews} page{current.pageViews > 1 ? "s" : ""} vue
          {current.pageViews > 1 ? "s" : ""}
        </span>
      </p>

      <div aria-hidden="true" className="flex gap-2">
        {/* Échelle verticale */}
        <div className="flex h-32 flex-col justify-between text-right text-xs text-muted-foreground tabular-nums">
          <span>{top}</span>
          <span>0</span>
        </div>
        <div className="relative flex-1">
          {/* Lignes de repère discrètes */}
          <div className="pointer-events-none absolute inset-x-0 top-0 border-t" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 border-t" />
          <div className="flex h-32 items-end gap-0.5" onMouseLeave={() => setActive(null)}>
            {series.map((point, index) => (
              <div
                key={point.day}
                onMouseEnter={() => setActive(index)}
                className="flex h-full flex-1 cursor-default items-end justify-center"
              >
                <div
                  className={
                    point.visitors > 0
                      ? `w-full max-w-6 rounded-t-[4px] transition-opacity duration-200 ${
                          active === null || active === index ? "bg-highlight" : "bg-highlight opacity-40"
                        }`
                      : "h-0.5 w-full max-w-6 bg-border"
                  }
                  style={point.visitors > 0 ? { height: `${(point.visitors / top) * 100}%` } : undefined}
                />
              </div>
            ))}
          </div>
          <div className="mt-1.5 flex justify-between text-xs text-muted-foreground">
            <span>{formatDay(series[0].day, "short")}</span>
            <span>Aujourd&apos;hui</span>
          </div>
        </div>
      </div>

      {/* Même information sous forme de tableau, pour les lecteurs d'écran */}
      <table className="sr-only">
        <caption>Visiteurs par jour, 30 derniers jours</caption>
        <thead>
          <tr>
            <th scope="col">Jour</th>
            <th scope="col">Visiteurs</th>
            <th scope="col">Pages vues</th>
          </tr>
        </thead>
        <tbody>
          {series.map((point) => (
            <tr key={point.day}>
              <th scope="row">{formatDay(point.day, "long")}</th>
              <td>{point.visitors}</td>
              <td>{point.pageViews}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
