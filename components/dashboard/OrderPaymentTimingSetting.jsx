"use client";

import { cn } from "../ui/cn";
import { useI18n } from "../../lib/i18n/useI18n";

export default function OrderPaymentTimingSetting({ value, onChange, disabled = false }) {
  const { t } = useI18n();
  const timing = value === "after_ready" ? "after_ready" : "before_kitchen";

  return (
    <div className="space-y-1">
      <div className="relative">
        <select
          id="order-payment-timing"
          value={timing}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          className={cn(
            "h-12 w-full appearance-none rounded-xl border border-zinc-200 bg-white px-3 pt-4 text-sm text-zinc-900 shadow-sm outline-none transition",
            "focus:border-zinc-300 focus:ring-2 focus:ring-zinc-900/10",
            disabled && "cursor-not-allowed border-zinc-200 bg-zinc-50 text-zinc-400",
          )}
        >
          <option value="before_kitchen">{t("orders.paymentTiming.before_kitchen")}</option>
          <option value="after_ready">{t("orders.paymentTiming.after_ready")}</option>
        </select>
        <label
          htmlFor="order-payment-timing"
          className="pointer-events-none absolute left-3 top-2 text-xs font-semibold text-zinc-500 rtl:left-auto rtl:right-3"
        >
          {t("orders.paymentTiming.label")}
        </label>
        <svg
          viewBox="0 0 24 24"
          className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500 rtl:right-auto rtl:left-3"
          fill="none"
          aria-hidden="true"
        >
          <path d="M7 10l5 5 5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </div>
      <p className="text-xs text-zinc-500">{t("orders.paymentTiming.hint")}</p>
    </div>
  );
}
