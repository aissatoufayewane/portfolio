"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Menu, X } from "lucide-react";
import { AdminNavList } from "@/components/admin/AdminNavList";
import { Button } from "@/components/ui/button";

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

// Menu de l'Admin sur mobile (< 1024 px) : panneau latéral.
// Mêmes règles d'accessibilité que le menu du site : Échap, focus gardé, focus rendu au bouton.
export function AdminMobileNav({ unreadMessages, siteName }: { unreadMessages: number; siteName: string }) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const panel = panelRef.current;
    const trigger = triggerRef.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panel?.querySelector<HTMLElement>(FOCUSABLE)?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        return;
      }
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
        aria-label="Ouvrir le menu de l'administration"
        aria-expanded={open}
        aria-controls="menu-admin-mobile"
        onClick={() => setOpen(true)}
      >
        <Menu aria-hidden="true" />
      </Button>

      {open &&
        createPortal(
          <div className="fixed inset-0 z-50 flex">
            {/* Fond sombre : un clic dessus ferme le menu */}
            <div className="absolute inset-0 bg-foreground/30" aria-hidden="true" onClick={() => setOpen(false)} />
            <div
              id="menu-admin-mobile"
              ref={panelRef}
              role="dialog"
              aria-modal="true"
              aria-label="Menu de l'administration"
              className="relative flex h-full w-[min(20rem,85vw)] flex-col overflow-y-auto bg-card px-4 pb-6 text-card-foreground animate-in slide-in-from-left duration-200"
            >
              <div className="flex h-16 items-center justify-between">
                <span className="font-heading text-lg">
                  {siteName} <span className="text-highlight">· Admin</span>
                </span>
                <Button variant="ghost" size="icon" aria-label="Fermer le menu" onClick={() => setOpen(false)}>
                  <X aria-hidden="true" />
                </Button>
              </div>
              <AdminNavList unreadMessages={unreadMessages} onNavigate={() => setOpen(false)} />
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
