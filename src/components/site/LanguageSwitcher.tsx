import { cn } from "@/lib/utils";

// Sélecteur de langue FR / EN.
// PROVISOIRE : visuel uniquement. Le changement de langue réel sera branché avec next-intl.
export function LanguageSwitcher({ className }: { className?: string }) {
  const current = "fr";

  return (
    <div
      role="group"
      aria-label="Langue du site"
      className={cn("inline-flex h-11 items-center rounded-full border p-1 text-sm", className)}
    >
      {(["fr", "en"] as const).map((lang) => (
        <button
          key={lang}
          type="button"
          aria-pressed={lang === current}
          className={cn(
            "h-9 min-w-11 cursor-pointer rounded-full px-3 font-medium uppercase transition-colors duration-200",
            lang === current
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          {lang}
        </button>
      ))}
    </div>
  );
}
