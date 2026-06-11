"use client";

import { useCallback, useEffect, useState } from "react";
import { ayanAdminApi } from "../../../../features/admin/ayan.api";
import { useRouter } from "next/navigation";
import { useI18n } from "../../../../lib/i18n/useI18n";
import { Button } from "../../../../components/ui/Button";

export default function AdminAyanTicketsPage() {
  const { t } = useI18n();
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [replyDrafts, setReplyDrafts] = useState({});
  const [suggestBusy, setSuggestBusy] = useState(null);
  const router = useRouter();

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await ayanAdminApi.listTickets(statusFilter ? { status: statusFilter } : {});
      setTickets(Array.isArray(res?.data) ? res.data : []);
    } catch (e) {
      setError(e?.message || "Error");
      setTickets([]);
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    load();
  }, [load]);

  async function patchTicket(id, body) {
    try {
      await ayanAdminApi.patchTicket(id, body);
      await load();
    } catch (e) {
      setError(e?.message || "Error");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-ink">{t("admin.ayan.tickets.title")}</h1>
          <p className="mt-1 text-sm text-graphite">{t("admin.ayan.tickets.subtitle")}</p>
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-black/10 px-2 py-1 text-sm"
        >
          <option value="">{t("admin.ayan.tickets.allStatuses")}</option>
          <option value="open">open</option>
          <option value="in_progress">in_progress</option>
          <option value="resolved">resolved</option>
        </select>
      </div>

      {error ? <p className="text-sm text-rose-600">{error}</p> : null}

      {loading ? (
        <p className="text-sm text-graphite">{t("common.loading")}</p>
      ) : (
        <div className="space-y-3">
          {tickets.map((ticket) => (
            <div key={ticket.id} className="rounded-xl border border-black/10 p-4 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-semibold text-ink">#{ticket.id} — {ticket.subject}</p>
                  <p className="text-xs text-graphite">
                    {ticket.user?.name} · {ticket.audience} · {ticket.priority}
                  </p>
                </div>
                <span className="rounded-full bg-mist px-2 py-0.5 text-xs">{ticket.status}</span>
              </div>
              <p className="mt-2 text-graphite whitespace-pre-wrap">{ticket.message}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button variant="ghost" onClick={() => patchTicket(ticket.id, { status: "in_progress" })}>
                  in_progress
                </Button>
                <Button variant="ghost" onClick={() => patchTicket(ticket.id, { status: "resolved" })}>
                  resolved
                </Button>
              </div>
              <textarea
                value={replyDrafts[ticket.id] ?? ticket.admin_reply ?? ""}
                onChange={(e) =>
                  setReplyDrafts((d) => ({ ...d, [ticket.id]: e.target.value }))
                }
                rows={3}
                placeholder={t("admin.ayan.tickets.replyPlaceholder")}
                className="mt-3 w-full rounded-lg border border-black/10 px-3 py-2 text-sm"
              />
              <div className="mt-2 flex flex-wrap gap-2">
                <Button
                  onClick={() =>
                    patchTicket(ticket.id, {
                      admin_reply: replyDrafts[ticket.id] ?? "",
                      status: "resolved",
                    })
                  }
                >
                  {t("admin.ayan.tickets.sendReply")}
                </Button>
                {ticket.status === "resolved" || replyDrafts[ticket.id] ? (
                  <Button
                    variant="ghost"
                    disabled={suggestBusy === ticket.id}
                    onClick={async () => {
                      setSuggestBusy(ticket.id);
                      setError("");
                      try {
                        await ayanAdminApi.suggestKnowledgeFromTicket(ticket.id);
                        router.push("/admin/ayan/knowledge-candidates");
                      } catch (e) {
                        setError(e?.message || "Error");
                      } finally {
                        setSuggestBusy(null);
                      }
                    }}
                  >
                    {t("admin.ayan.tickets.suggestKnowledge")}
                  </Button>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
