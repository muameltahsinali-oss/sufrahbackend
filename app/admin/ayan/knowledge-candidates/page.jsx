"use client";

import { useCallback, useEffect, useState } from "react";
import { ayanAdminApi } from "../../../../features/admin/ayan.api";
import { useI18n } from "../../../../lib/i18n/useI18n";
import { Button } from "../../../../components/ui/Button";

export default function AdminKnowledgeCandidatesPage() {
  const { t } = useI18n();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await ayanAdminApi.listKnowledgeCandidates({ status: "pending" });
      setItems(Array.isArray(res?.data) ? res.data : []);
    } catch (e) {
      setError(e?.message || "Error");
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function approve(id) {
    setBusyId(id);
    try {
      await ayanAdminApi.approveKnowledgeCandidate(id);
      await load();
    } catch (e) {
      setError(e?.message || "Error");
    } finally {
      setBusyId(null);
    }
  }

  async function reject(id) {
    setBusyId(id);
    try {
      await ayanAdminApi.rejectKnowledgeCandidate(id, {});
      await load();
    } catch (e) {
      setError(e?.message || "Error");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-ink">{t("admin.ayan.candidates.title")}</h1>
        <p className="mt-1 text-sm text-graphite">{t("admin.ayan.candidates.subtitle")}</p>
      </div>

      {error ? <p className="text-sm text-rose-600">{error}</p> : null}

      {loading ? (
        <p className="text-sm text-graphite">{t("common.loading")}</p>
      ) : items.length === 0 ? (
        <p className="text-sm text-graphite">{t("admin.ayan.candidates.empty")}</p>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div key={item.id} className="rounded-xl border border-black/10 p-4 text-sm">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="font-semibold text-ink">{item.title}</p>
                  <p className="text-xs text-graphite">
                    #{item.id} · {item.locale} · ticket {item.ticket_id || "—"}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button
                    disabled={busyId === item.id}
                    onClick={() => approve(item.id)}
                  >
                    {t("admin.ayan.candidates.approve")}
                  </Button>
                  <Button
                    variant="ghost"
                    disabled={busyId === item.id}
                    onClick={() => reject(item.id)}
                  >
                    {t("admin.ayan.candidates.reject")}
                  </Button>
                </div>
              </div>
              <p className="mt-2 whitespace-pre-wrap text-graphite">{item.body}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
