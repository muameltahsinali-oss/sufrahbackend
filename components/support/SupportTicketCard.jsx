"use client";

import { useState } from "react";
import { MessageCircle, Sparkles } from "lucide-react";
import { useI18n } from "../../lib/i18n/useI18n";
import { cn } from "../ui/cn";
import {
  formatTicketDate,
  isAyanHandoffTicket,
  parseTicketForDisplay,
} from "../../lib/support/ticketDisplay";

const STATUS_STYLES = {
  open: "bg-sky-50 text-sky-700 ring-sky-200/80",
  pending: "bg-amber-50 text-amber-800 ring-amber-200/80",
  resolved: "bg-emerald-50 text-emerald-700 ring-emerald-200/80",
  closed: "bg-zinc-100 text-zinc-600 ring-zinc-200/80",
};

function statusStyle(status) {
  return STATUS_STYLES[String(status || "").toLowerCase()] || STATUS_STYLES.open;
}

/**
 * @param {{ ticket: object }} props
 */
export default function SupportTicketCard({ ticket }) {
  const { t, locale, isAr } = useI18n();
  const [expanded, setExpanded] = useState(false);
  const parsed = parseTicketForDisplay(ticket);
  const fromAyan = isAyanHandoffTicket(ticket);
  const statusKey = `support.tickets.status.${String(ticket.status || "open").toLowerCase()}`;
  const statusLabel = t(statusKey) !== statusKey ? t(statusKey) : ticket.status;
  const dateLabel = formatTicketDate(ticket.created_at, locale);

  return (
    <article className="overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-sm transition hover:border-brand/20 hover:shadow-md">
      <div className="p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              {fromAyan ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-brand/8 px-2 py-0.5 text-[11px] font-semibold text-brand">
                  <Sparkles className="h-3 w-3" aria-hidden />
                  {t("support.tickets.fromAyan")}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-2 py-0.5 text-[11px] font-semibold text-graphite">
                  <MessageCircle className="h-3 w-3" aria-hidden />
                  {t("support.tickets.manual")}
                </span>
              )}
              {dateLabel ? (
                <span className="text-xs text-ash">{dateLabel}</span>
              ) : null}
            </div>
            <h3 className="text-base font-semibold leading-snug text-ink">{ticket.subject}</h3>
          </div>
          <span
            className={cn(
              "shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset",
              statusStyle(ticket.status),
            )}
          >
            {statusLabel}
          </span>
        </div>

        {parsed.preview ? (
          <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-graphite">{parsed.preview}</p>
        ) : null}

        {fromAyan && parsed.messages.length > 0 ? (
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="mt-3 text-xs font-semibold text-brand hover:underline"
          >
            {expanded ? t("support.tickets.hideConversation") : t("support.tickets.viewConversation")}
          </button>
        ) : null}

        {expanded && parsed.messages.length > 0 ? (
          <div className="mt-3 space-y-2 rounded-xl bg-mist/60 p-3">
            <p className="text-xs font-semibold text-graphite">{t("support.tickets.conversation")}</p>
            {parsed.messages.map((msg, idx) => (
              <div
                key={`${msg.role}-${idx}`}
                className={cn(
                  "rounded-xl px-3 py-2 text-sm leading-relaxed",
                  msg.role === "user"
                    ? "bg-white text-ink ring-1 ring-black/5"
                    : "bg-brand/5 text-graphite",
                )}
              >
                <span className="mb-0.5 block text-[11px] font-semibold uppercase tracking-wide text-ash">
                  {msg.role === "user"
                    ? isAr
                      ? "أنت"
                      : "You"
                    : isAr
                      ? "أيان"
                      : "Ayan"}
                </span>
                {msg.content}
              </div>
            ))}
          </div>
        ) : null}

        {ticket.admin_reply ? (
          <div className="mt-4 rounded-xl border border-brand/15 bg-brand/5 p-3">
            <p className="text-xs font-semibold text-brand">{t("support.tickets.reply")}</p>
            <p className="mt-1 text-sm leading-relaxed text-ink">{ticket.admin_reply}</p>
          </div>
        ) : null}
      </div>
    </article>
  );
}
