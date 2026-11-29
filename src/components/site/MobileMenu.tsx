"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LanguageSwitcher } from "@/components/site/LanguageSwitcher";
import { ThemeToggle } from "@/components/site/ThemeToggle";
import type { Locale } from "@/lib/i18n/locales";

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

type MobileMenuProps = {
  siteName: string;
  locale: Locale;
  links: { href: string; label: string }[];
  labels: { open: string; close: string; label: string; nav: string };
  languageLabels: { group: string; fr: string; en: string };
  themeLabels: { toLight: string; toDark: string };
};

// Menu mobile (< 1024 px) : panneau plein écran.
// Accessibilité : fermeture avec Échap, focus gardé dans le panneau, focus rendu au bouton à la fermeture.
export function MobileMenu({ siteName, locale, links, labels, languageLabels, themeLabels }: MobileMenuProps) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const panel = panelRef.current;
    const trigger = triggerRef.current;

    // Bloque le défilement de la page derrière le panneau
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    // Place le focus sur le premier élément du panneau
    panel?.querySelector<HTMLElement>(FOCUSABLE)?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        return;
      }
      // Piège à focus : Tab et Maj+Tab tournent en boucle à l'intérieur du panneau
      if (event.key === "Tab" && panel) {
        const items = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE));
        const first = items[0];
        const last = items[items.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      trigger?.focus();
    };
  }, [open]);

  return (
    <div className="lg:hidden">
      <Button
        ref={triggerRef}
        variant="ghost"
        size="icon"
        aria-label={labels.open}
        aria-expanded={open}
        aria-controls="menu-mobile"
        onClick={() => setOpen(true)}
      >
        <Menu aria-hidden="true" />
      </Button>

      {/* Le panneau est rendu directement dans <body> (portail) : le flou de l'en-tête
          (backdrop-filter) empêcherait sinon un élément « fixed » de couvrir tout l'écran. */}
      {open && createPortal(
        <div
          id="menu-mobile"
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-label={labels.label}
          className="fixed inset-0 z-50 flex flex-col bg-background px-4 animate-in fade-in duration-200 sm:px-8"
        >
          <div className="flex h-16 items-center justify-between">
            <span className="font-heading text-xl">{siteName}</span>
            <Button variant="ghost" size="icon" aria-label={labels.close} onClick={() => setOpen(false)}>
              <X aria-hidden="true" />
            </Button>
          </div>

          <nav aria-label={labels.nav} className="flex-1 pt-8">
            <ul className="flex flex-col gap-2">
              {links.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className="block rounded-lg py-3 font-heading text-[1.75rem] text-foreground no-underline hover:text-highlight"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center justify-between border-t py-6">
            <LanguageSwitcher locale={locale} labels={languageLabels} />
            <ThemeToggle labels={themeLabels} />
          </div>
        </div>,
        document.body,
      )}
    </div>
  );
}
