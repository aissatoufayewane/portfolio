"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LOCALES, localePath, stripLocale, type Locale } from "@/lib/i18n/locales";
import { cn } from "@/lib/utils";

// Sélecteur de langue FR / EN : de vrais liens qui gardent la même page
// (sur /projets/clip-birima, « EN » mène à /en/projets/clip-birima).
export function LanguageSwitcher({
  locale,
  labels,
  className,
}: {
  locale: Locale;
  labels: { group: string; fr: string; en: string };
  className?: string;
}) {
  const pathname = usePathname();
  const basePath = stripLocale(pathname || "/");

  return (
    <nav aria-label={labels.group} className={cn("inline-flex h-11 items-center rounded-full border p-1 text-sm", className)}>
      {LOCALES.map((lang) => {
        const active = lang === locale;
        return (
          <Link
            key={lang}
            href={localePath(lang, basePath)}
            hrefLang={lang}
            lang={lang}
            aria-current={active ? "true" : undefined}
            className={cn(
              "flex h-9 min-w-11 items-center justify-center rounded-full px-3 font-medium uppercase no-underline transition-colors duration-200",
              active ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {/* Nom lu par les lecteurs d'écran : « fr (Français) ». Il contient le texte visible « FR »,
                pour que la commande vocale « clique sur FR » fonctionne (WCAG 2.5.3) */}
            {lang}
            <span className="sr-only"> ({labels[lang]})</span>
          </Link>
        );
      })}
    </nav>
  );
}
