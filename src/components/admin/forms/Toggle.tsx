"use client";

import { cn } from "@/lib/utils";

// Interrupteur oui / non accessible (rôle « switch » : annoncé « activé / désactivé » par les lecteurs d'écran)
export function Toggle({
  label,
  checked,
  onChange,
  disabled,
  hideLabel,
}: {
  label: string;
  checked: boolean;
  onChange: (value: boolean) => void;
  disabled?: boolean;
  /** Masque visuellement le libellé (il reste lu par les lecteurs d'écran) */
  hideLabel?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full text-sm font-medium disabled:cursor-not-allowed disabled:opacity-50"
    >
      <span
        aria-hidden="true"
        className={cn(
          "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors duration-200",
          checked ? "border-primary bg-primary" : "bg-muted",
        )}
      >
        <span
          className={cn(
            "inline-block size-4 rounded-full shadow transition-transform duration-200",
            checked ? "translate-x-6 bg-primary-foreground" : "translate-x-1 bg-muted-foreground",
          )}
        />
      </span>
      <span className={hideLabel ? "sr-only" : undefined}>{label}</span>
    </button>
  );
}
