"use client";

import { Button } from "../ui/Button";
import { useI18n } from "../../lib/i18n/useI18n";

export default function AyanActionConfirmModal({ open, action, busy, onConfirm, onCancel }) {
  const { t, isAr } = useI18n();

  if (!open || !action) return null;

  const preview = action.preview || {};
  const before = preview.before || {};
  const after = preview.after || {};

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/40 p-4" dir={isAr ? "rtl" : "ltr"}>
      <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl">
        <h3 className="text-base font-semibold text-ink">{t("support.ayan.confirmTitle")}</h3>
        <p className="mt-1 text-sm text-ash">{t("support.ayan.confirmDesc")}</p>

        <div className="mt-4 space-y-2 rounded-xl bg-mist/60 p-3 text-sm">
          <p className="font-medium text-ink">{t("support.ayan.actionType")}: {action.type}</p>
          {Object.keys(after).map((key) => (
            <div key={key} className="flex justify-between gap-2 border-t border-black/5 pt-2">
              <span className="text-ash">{key}</span>
              <span className="text-ink">
                {String(before[key] ?? "—")} → <strong>{String(after[key] ?? "—")}</strong>
              </span>
            </div>
          ))}
        </div>

        <div className="mt-5 flex gap-2 justify-end">
          <Button variant="ghost" onClick={onCancel} disabled={busy}>
            {t("common.cancel")}
          </Button>
          <Button onClick={onConfirm} disabled={busy}>
            {busy ? t("common.loading") : t("support.ayan.confirmBtn")}
          </Button>
        </div>
      </div>
    </div>
  );
}
