import { CalendarClock, Construction, Mail } from "lucide-react";

export type MaintenanceViewProps = {
  name: string;
  title: string;
  message: string;
  /** Date de retour au format AAAA-MM-JJ (facultative) */
  returnDate?: string;
  email?: string;
  /** Langue des dates (« fr-FR » ou « en-GB ») */
  dateLocale: string;
  labels: { label: string; expectedReturn: string; contact: string };
};

// Formate « 2026-12-15 » en « lundi 15 décembre 2026 » (ou en anglais)
function formatReturnDate(value: string, dateLocale: string) {
  const date = new Date(`${value}T12:00:00Z`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(dateLocale, { dateStyle: "full", timeZone: "UTC" }).format(date);
}

// Page affichée à la place du site quand le mode maintenance est activé dans l'Admin.
// Composant d'affichage pur : utilisé par le site ET par l'aperçu en direct du module Maintenance.
export function MaintenanceView({ name, title, message, returnDate, email, dateLocale, labels }: MaintenanceViewProps) {
  return (
    <div className="flex flex-1 items-center justify-center px-4 py-16 sm:px-8 lg:py-24">
      <div className="w-full max-w-xl text-center">
        <p className="mb-10 font-heading text-[1.5rem] text-foreground">{name}</p>
        <span className="mx-auto mb-6 flex size-16 items-center justify-center rounded-full bg-secondary text-highlight">
          <Construction className="size-7" aria-hidden="true" />
        </span>
        <p className="mb-3 text-[0.8125rem] font-medium tracking-[0.12em] text-highlight uppercase">{labels.label}</p>
        <h1 className="mx-auto mb-6 max-w-[20ch]">{title}</h1>
        <p className="mx-auto mb-8 max-w-prose whitespace-pre-line text-muted-foreground">{message}</p>
        {returnDate && (
          <p className="mb-8 inline-flex items-center gap-2 rounded-full border bg-card px-5 py-2.5 text-sm font-medium">
            <CalendarClock className="size-4 text-highlight" aria-hidden="true" />
            {labels.expectedReturn.replace("{date}", formatReturnDate(returnDate, dateLocale))}
          </p>
        )}
        {email && (
          <p className="text-sm text-muted-foreground">
            {labels.contact}{" "}
            <a href={`mailto:${email}`} className="inline-flex items-center gap-1 font-medium hover:underline">
              <Mail className="size-4" aria-hidden="true" />
              {email}
            </a>
          </p>
        )}
      </div>
    </div>
  );
}
