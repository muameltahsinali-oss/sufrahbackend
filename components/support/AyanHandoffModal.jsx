"use client";

import { Headset, MessageCircle, X } from "lucide-react";
import { useI18n } from "../../lib/i18n/useI18n";
import { Button } from "../ui/Button";

export default function AyanHandoffModal({
  open,
  busy = false,
  whatsappAvailable = false,
  onClose,
  onChooseTicket,
  onChooseWhatsApp,
}) {
  const { t, isAr } = useI18n();

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[85] flex items-end justify-center bg-black/45 p-0 sm:items-center sm:p-4"
      dir={isAr ? "rtl" : "ltr"}
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-t-2xl bg-white p-5 shadow-xl sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-ink">{t("support.ayan.handoffTitle")}</h3>
            <p className="mt-1 text-sm text-ash">{t("support.ayan.handoffDesc")}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            className="rounded-lg p-1 text-ash hover:bg-mist disabled:opacity-50"
            aria-label={t("common.close")}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-2">
          <button
            type="button"
            disabled={busy}
            onClick={onChooseTicket}
            className="flex w-full items-center gap-3 rounded-xl border border-black/10 bg-paper/40 p-3 text-start transition hover:border-brand/30 hover:bg-brand/5 disabled:opacity-50"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand">
              <Headset className="h-5 w-5" strokeWidth={2} />
            </span>
            <span>
              <span className="block text-sm font-semibold text-ink">{t("support.ayan.handoffTicket")}</span>
              <span className="mt-0.5 block text-xs text-ash">{t("support.ayan.handoffTicketDesc")}</span>
            </span>
          </button>

          <button
            type="button"
            disabled={busy || !whatsappAvailable}
            onClick={onChooseWhatsApp}
            className="flex w-full items-center gap-3 rounded-xl border border-black/10 bg-paper/40 p-3 text-start transition hover:border-emerald-500/30 hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600">
              <MessageCircle className="h-5 w-5" strokeWidth={2} />
            </span>
            <span>
              <span className="block text-sm font-semibold text-ink">{t("support.ayan.handoffWhatsApp")}</span>
              <span className="mt-0.5 block text-xs text-ash">
                {whatsappAvailable
                  ? t("support.ayan.handoffWhatsAppDesc")
                  : t("support.ayan.handoffWhatsAppUnavailable")}
              </span>
            </span>
          </button>
        </div>

        <div className="mt-4 flex justify-end">
          <Button variant="ghost" onClick={onClose} disabled={busy}>
            {t("common.cancel")}
          </Button>
        </div>
      </div>
    </div>
  );
}
