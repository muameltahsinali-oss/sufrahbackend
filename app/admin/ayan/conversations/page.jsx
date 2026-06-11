"use client";

import { useCallback, useEffect, useState } from "react";
import { ayanAdminApi } from "../../../../features/admin/ayan.api";
import { useI18n } from "../../../../lib/i18n/useI18n";

export default function AdminAyanConversationsPage() {
  const { t } = useI18n();
  const [sessions, setSessions] = useState([]);
  const [selected, setSelected] = useState(null);
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await ayanAdminApi.listConversations();
      setSessions(Array.isArray(res?.data) ? res.data : []);
    } catch (e) {
      setError(e?.message || "Error");
      setSessions([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function openSession(id) {
    setSelected(id);
    setDetail(null);
    try {
      const res = await ayanAdminApi.getConversation(id);
      setDetail(res?.data ?? null);
    } catch (e) {
      setError(e?.message || "Error");
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="space-y-4">
        <div>
          <h1 className="text-xl font-semibold text-ink">{t("admin.ayan.conversations.title")}</h1>
          <p className="mt-1 text-sm text-graphite">{t("admin.ayan.conversations.subtitle")}</p>
        </div>
        {error ? <p className="text-sm text-rose-600">{error}</p> : null}
        {loading ? (
          <p className="text-sm text-graphite">{t("common.loading")}</p>
        ) : (
          <div className="space-y-2">
            {sessions.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => openSession(s.id)}
                className={`w-full rounded-xl border p-3 text-start text-sm ${
                  selected === s.id ? "border-brand bg-brand/5" : "border-black/10"
                }`}
              >
                <p className="font-medium text-ink">#{s.id} — {s.user?.name || "—"}</p>
                <p className="text-xs text-graphite">
                  {s.audience} · {s.messages_count} msgs · {s.created_at}
                </p>
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="rounded-xl border border-black/10 p-4">
        {!detail ? (
          <p className="text-sm text-graphite">{t("admin.ayan.conversations.select")}</p>
        ) : (
          <div className="space-y-3 max-h-[70vh] overflow-y-auto">
            {(detail.messages || []).map((m) => (
              <div
                key={m.id}
                className={`rounded-lg px-3 py-2 text-sm ${
                  m.role === "user" ? "bg-mist ms-4" : "bg-brand/10 me-4"
                }`}
              >
                <p className="text-[10px] uppercase text-graphite">{m.role}</p>
                <p className="whitespace-pre-wrap text-ink">{m.content}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
