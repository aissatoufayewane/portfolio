"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, ChevronDown, ChevronLeft, ChevronRight, Copy, Inbox, Mail, MailOpen, Reply } from "lucide-react";
import { useAdminHref } from "@/components/admin/AdminPathProvider";
import { FormStatus } from "@/components/admin/forms/fields";
import { ConfirmDeleteButton } from "@/components/admin/forms/list-controls";
import { useAdminAction } from "@/components/admin/forms/use-admin-action";
import { Button, buttonVariants } from "@/components/ui/button";
import { deleteMessage, setMessageRead } from "@/lib/actions/admin/messages";
import type { AdminMessage, MessageFilter } from "@/lib/data/admin";
import { cn } from "@/lib/utils";

type Message = AdminMessage & { when: string; fullDate: string };

const FILTER_LABELS: Record<MessageFilter, string> = { tous: "Tous", "non-lus": "Non lus", lus: "Lus" };
const REPLY_SUBJECT = "Re : votre message sur mon portfolio";

// Paramètres d'adresse d'un filtre et d'une page (« ?filtre=non-lus&page=2 »)
const pageQuery = (filter: MessageFilter, page: number) => {
  const params = new URLSearchParams();
  if (filter !== "tous") params.set("filtre", filter);
  if (page > 1) params.set("page", String(page));
  const query = params.toString();
  return query ? `?${query}` : "";
};

// Une carte de message : fermée (aperçu) ou ouverte (message complet + actions)
function MessageCard({ message, run, pending }: { message: Message; run: ReturnType<typeof useAdminAction>["run"]; pending: boolean }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const panelId = `message-${message.id}`;

  function toggle() {
    const next = !open;
    setOpen(next);
    // Ouvrir un message non lu le marque comme lu
    if (next && !message.lu) run(() => setMessageRead(message.id, true));
  }

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(message.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  // Le texte du message est toujours affiché comme du texte (React l'échappe) : aucun code n'est exécuté
  return (
    <li className={cn("rounded-xl border bg-card text-card-foreground", !message.lu && "border-highlight/40")}>
      <button
        type="button"
        onClick={toggle}
        aria-expanded={open}
        aria-controls={panelId}
        className="flex w-full cursor-pointer items-start gap-3 rounded-xl p-4 text-left sm:p-5"
      >
        <span
          className={cn(
            "mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full",
            message.lu ? "bg-secondary text-muted-foreground" : "bg-primary text-primary-foreground",
          )}
        >
          {message.lu ? <MailOpen className="size-4" aria-hidden="true" /> : <Mail className="size-4" aria-hidden="true" />}
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className={cn("text-base", message.lu ? "font-normal" : "font-semibold")}>{message.nom}</span>
            {!message.lu && (
              <span className="rounded-full bg-primary px-2 py-0.5 text-xs font-medium text-primary-foreground">Non lu</span>
            )}
            <span className="text-xs text-muted-foreground" title={message.fullDate}>
              {message.when}
            </span>
          </span>
          <span className="block truncate text-sm text-muted-foreground">{message.email}</span>
          {!open && <span className="mt-1 line-clamp-2 block text-sm text-muted-foreground">{message.message}</span>}
        </span>
        <ChevronDown
          className={cn("mt-2 size-5 shrink-0 text-muted-foreground transition-transform duration-200", open && "rotate-180")}
          aria-hidden="true"
        />
        <span className="sr-only">{open ? "Fermer le message" : "Ouvrir le message"}</span>
      </button>

      {open && (
        <div id={panelId} className="border-t px-4 pt-4 pb-4 sm:px-5">
          <p className="mb-1 text-xs text-muted-foreground">Reçu le {message.fullDate}</p>
          <p className="text-base break-words whitespace-pre-line">{message.message}</p>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <a
              href={`mailto:${encodeURIComponent(message.email)}?subject=${encodeURIComponent(REPLY_SUBJECT)}`}
              className={cn(buttonVariants({ size: "sm" }), "no-underline")}
            >
              <Reply data-icon="inline-start" aria-hidden="true" />
              Répondre par e-mail
            </a>
            <Button type="button" variant="outline" size="sm" onClick={copyEmail}>
              {copied ? <Check data-icon="inline-start" aria-hidden="true" /> : <Copy data-icon="inline-start" aria-hidden="true" />}
              {copied ? "E-mail copié" : "Copier l'e-mail"}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={pending}
              onClick={() => run(() => setMessageRead(message.id, !message.lu))}
            >
              {message.lu ? <Mail data-icon="inline-start" aria-hidden="true" /> : <MailOpen data-icon="inline-start" aria-hidden="true" />}
              {message.lu ? "Marquer comme non lu" : "Marquer comme lu"}
            </Button>
            <span className="ml-auto">
              <ConfirmDeleteButton
                itemLabel={`message de ${message.nom}`}
                disabled={pending}
                title={`Supprimer le message de ${message.nom} ?`}
                description="La suppression est définitive : le message ne pourra pas être récupéré."
                onConfirm={() => run(() => deleteMessage(message.id))}
              />
            </span>
          </div>
        </div>
      )}
    </li>
  );
}

// Module Messages : filtres, liste paginée, lecture, réponse et suppression
export function MessagesManager({
  filter,
  counts,
  page,
  totalPages,
  messages,
}: {
  filter: MessageFilter;
  counts: Record<MessageFilter, number>;
  page: number;
  totalPages: number;
  messages: Message[];
}) {
  const { status, pending, run } = useAdminAction();
  const adminHref = useAdminHref();
  const pageHref = (target: MessageFilter, targetPage: number) => `${adminHref("/messages")}${pageQuery(target, targetPage)}`;

  return (
    <div className="space-y-5">
      <nav aria-label="Filtrer les messages" className="flex flex-wrap gap-2">
        {(Object.keys(FILTER_LABELS) as MessageFilter[]).map((key) => {
          const active = key === filter;
          return (
            <Link
              key={key}
              href={pageHref(key, 1)}
              aria-current={active ? "page" : undefined}
              className={cn(
                "inline-flex h-10 items-center gap-2 rounded-full border px-4 text-sm font-medium no-underline transition-colors duration-200",
                active ? "border-primary bg-primary text-primary-foreground" : "text-foreground hover:bg-secondary/60",
              )}
            >
              {FILTER_LABELS[key]}
              <span className={cn("rounded-full px-2 text-xs tabular-nums", active ? "bg-primary-foreground/20" : "bg-secondary")}>
                {counts[key]}
              </span>
            </Link>
          );
        })}
      </nav>

      <FormStatus status={status && !status.ok ? status : null} />

      {messages.length === 0 ? (
        <div className="flex flex-col items-center rounded-xl border border-dashed bg-card px-6 py-12 text-center text-card-foreground">
          <Inbox className="mb-3 size-10 text-muted-foreground" aria-hidden="true" />
          <p className="font-medium">
            {filter === "non-lus" ? "Aucun message non lu." : filter === "lus" ? "Aucun message lu." : "Aucun message pour l'instant."}
          </p>
          <p className="mt-1 max-w-md text-sm text-muted-foreground">
            Les messages envoyés depuis le formulaire de contact de votre site apparaîtront ici.
          </p>
        </div>
      ) : (
        <ul className="space-y-3">
          {messages.map((message) => (
            <MessageCard key={message.id} message={message} run={run} pending={pending} />
          ))}
        </ul>
      )}

      {totalPages > 1 && (
        <nav aria-label="Pages de messages" className="flex items-center justify-between gap-3">
          {page > 1 ? (
            <Link href={pageHref(filter, page - 1)} className={cn(buttonVariants({ variant: "outline", size: "sm" }), "no-underline")}>
              <ChevronLeft data-icon="inline-start" aria-hidden="true" />
              Plus récents
            </Link>
          ) : (
            <span />
          )}
          <span className="text-sm text-muted-foreground">
            Page {page} sur {totalPages}
          </span>
          {page < totalPages ? (
            <Link href={pageHref(filter, page + 1)} className={cn(buttonVariants({ variant: "outline", size: "sm" }), "no-underline")}>
              Plus anciens
              <ChevronRight data-icon="inline-end" aria-hidden="true" />
            </Link>
          ) : (
            <span />
          )}
        </nav>
      )}
    </div>
  );
}
