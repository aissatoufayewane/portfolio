"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut } from "lucide-react";
import { ADMIN_NAV } from "@/components/admin/admin-nav";
import { useAdminHref } from "@/components/admin/AdminPathProvider";
import { signOut } from "@/lib/actions/auth";
import { cn } from "@/lib/utils";

type AdminNavListProps = {
  unreadMessages: number;
  /** Appelé après un clic sur un lien (pour fermer le menu mobile) */
  onNavigate?: () => void;
};

// Liste des liens du menu Admin, partagée entre le menu fixe (ordinateur) et le panneau (mobile)
export function AdminNavList({ unreadMessages, onNavigate }: AdminNavListProps) {
  const pathname = usePathname();
  const adminHref = useAdminHref();
  const home = adminHref();

  const isActive = (href: string) => (href === home ? pathname === home : pathname.startsWith(href));

  return (
    <nav aria-label="Menu de l'administration" className="flex flex-1 flex-col gap-6">
      {ADMIN_NAV.map((group, groupIndex) => (
        <div key={group.label ?? groupIndex}>
          {group.label && (
            <p className="mb-2 px-3 text-xs font-medium tracking-[0.08em] text-muted-foreground uppercase">
              {group.label}
            </p>
          )}
          <ul className="space-y-1">
            {group.items.map((item) => {
              const href = adminHref(item.path);
              const active = isActive(href);
              const Icon = item.icon;
              const showBadge = item.path === "/messages" && unreadMessages > 0;
              return (
                <li key={item.path || "accueil"}>
                  <Link
                    href={href}
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium no-underline transition-colors duration-200",
                      active
                        ? "bg-secondary text-secondary-foreground"
                        : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground",
                    )}
                  >
                    <Icon className="size-5 shrink-0" aria-hidden="true" />
                    <span className="flex-1">{item.label}</span>
                    {showBadge && (
                      <span className="rounded-full bg-primary px-2 py-0.5 text-xs font-medium text-primary-foreground">
                        {unreadMessages}
                        <span className="sr-only"> non lu{unreadMessages > 1 ? "s" : ""}</span>
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}

      <form action={signOut} className="mt-auto border-t pt-4">
        <button
          type="submit"
          className="flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-lg px-3 text-sm font-medium text-muted-foreground transition-colors duration-200 hover:bg-secondary/60 hover:text-foreground"
        >
          <LogOut className="size-5 shrink-0" aria-hidden="true" />
          Se déconnecter
        </button>
      </form>
    </nav>
  );
}
