"use client";

import { useEffect, useState } from "react";
import { crmApi } from "../../features/crm/crm.api";
import { useI18n } from "../../lib/i18n/useI18n";
import { Button } from "../ui/Button";
import { FloatingInput } from "../ui/FloatingInput";

export function LostReasonModal({ open, onClose, onConfirm, loading = false }) {
  const { t, locale } = useI18n();
  const [reasons, setReasons] = useState([]);
  const [code, setCode] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await crmApi.listLostReasons();
        const list = Array.isArray(res?.data) ? res.data : [];
        if (!cancelled) {
          setReasons(list);
          setCode(list[0]?.code || "");
          setNote("");
          setError("");
        }
      } catch {
        if (!cancelled) setReasons([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [open]);

  if (!open) return null;

  function handleSubmit(e) {
    e.preventDefault();
    if (!code) {
      setError(t("sales.lead.lost.reasonRequired"));
      return;
    }
    onConfirm({ lost_reason_code: code, lost_note: note.trim() || null });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-2xl border border-black/10 bg-white p-5 shadow-xl"
      >
        <h2 className="text-lg font-semibold text-ink">{t("sales.lead.lost.title")}</h2>
        <p className="mt-1 text-sm text-graphite">{t("sales.lead.lost.subtitle")}</p>

        <div className="mt-4 space-y-3">
          <label className="block text-sm text-ink">
            <span className="mb-1 block font-medium">{t("sales.lead.lost.reason")}</span>
            <select
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="h-11 w-full rounded-xl border border-black/10 bg-paper px-3 text-sm"
            >
              <option value="">{t("sales.lead.lost.selectReason")}</option>
              {reasons.map((r) => (
                <option key={r.code} value={r.code}>
                  {locale === "ar" ? r.label_ar : r.label_en}
                </option>
              ))}
            </select>
          </label>
          <FloatingInput
            id="lost-note"
            label={t("sales.lead.lost.note")}
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
          {error ? <p className="text-sm text-danger">{error}</p> : null}
        </div>

        <div className="mt-5 flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={onClose} disabled={loading}>
            {t("common.cancel")}
          </Button>
          <Button type="submit" loading={loading}>
            {t("sales.lead.lost.confirm")}
          </Button>
        </div>
      </form>
    </div>
  );
}
