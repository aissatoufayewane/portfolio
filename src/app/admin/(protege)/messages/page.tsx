import type { Metadata } from "next";
import { AdminPageHeader } from "@/components/admin/AdminShell";
import { MessagesManager } from "@/components/admin/messages/MessagesManager";
import { getMessagesForAdmin, MESSAGES_PER_PAGE, type AdminMessage, type MessageFilter } from "@/lib/data/admin";

export const metadata: Metadata = { title: "Messages" };

// Page de l'Admin : données lues en direct (session + base), la navigation peut attendre un instant (voulu).
export const instant = false;

const FILTERS: MessageFilter[] = ["tous", "non-lus", "lus"];

const fullDate = new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeStyle: "short", timeZone: "Africa/Dakar" });
const relative = new Intl.RelativeTimeFormat("fr-FR", { numeric: "auto" });

// « il y a 2 heures » pendant une semaine, puis la date complète (calculé sur le serveur)
function formatWhen(value: string, now: number) {
  const date = new Date(value);
  const minutes = Math.round((date.getTime() - now) / 60000);
  if (minutes > -1) return "à l'instant";
  if (minutes > -60) return relative.format(minutes, "minute");
  if (minutes > -60 * 24) return relative.format(Math.round(minutes / 60), "hour");
  if (minutes > -60 * 24 * 7) return relative.format(Math.round(minutes / (60 * 24)), "day");
  return fullDate.format(date);
}

// Ajoute les dates lisibles à chaque message (l'heure de référence est lue une seule fois, à la requête)
function withDates(messages: AdminMessage[]) {
  const now = Date.now();
  return messages.map((message) => ({
    ...message,
    when: formatWhen(message.envoye_le, now),
    fullDate: fullDate.format(new Date(message.envoye_le)),
  }));
}

// Module Messages : messages reçus par le formulaire de contact du site
export default async function MessagesAdminPage({ searchParams }: PageProps<"/admin/messages">) {
  const params = await searchParams;
  const filter = FILTERS.includes(params.filtre as MessageFilter) ? (params.filtre as MessageFilter) : "tous";
  const requestedPage = Number(params.page);
  const page = Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;

  const { messages, filteredCount, counts } = await getMessagesForAdmin(filter, page);
  const totalPages = Math.max(1, Math.ceil(filteredCount / MESSAGES_PER_PAGE));

  return (
    <>
      <AdminPageHeader title="Messages" description="Les messages envoyés depuis le formulaire de contact de votre site." />
      <MessagesManager
        filter={filter}
        counts={counts}
        page={Math.min(page, totalPages)}
        totalPages={totalPages}
        messages={withDates(messages)}
      />
    </>
  );
}
