"use client";

import Link from "next/link";
import { useRealtimeStore } from "../../../store/realtimeStore";
import { PAYMENT_TIMING } from "../../../lib/orders/workflow";
import { cn } from "../../ui/cn";

export default function OrdersToolbar({
  t,
  searchQuery,
  onSearchChange,
  menuSettings,
  settingsHref = "/dashboard/menu/settings",
}) {
  const connectionState = useRealtimeStore((s) => s.connectionState);
  const showLiveWarning = connectionState === "fallback" || connectionState === "reconnecting";
  const paymentTiming = menuSettings?.order_payment_timing === PAYMENT_TIMING.AFTER_READY ? "after_ready" : "before_kitchen";

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="relative min-w-0 flex-1 sm:max-w-md">
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={t("orders.search.placeholder")}
          className="h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm text-zinc-900 shadow-sm outline-none transition focus:border-zinc-300 focus:ring-2 focus:ring-zinc-900/10"
        />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {showLiveWarning ? (
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium",
              connectionState === "fallback" ? "bg-red-50 text-red-700" : "bg-amber-50 text-amber-800",
            )}
          >
            <span
              className={cn(
                "h-1.5 w-1.5 rounded-full",
                connectionState === "fallback" ? "bg-red-500" : "bg-amber-500",
              )}
              aria-hidden="true"
            />
            {t(`orders.live.${connectionState}`)}
          </span>
        ) : null}
        <Link
          href={settingsHref}
          className="inline-flex items-center rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-xs font-medium text-zinc-700 transition hover:bg-zinc-100"
        >
          {t(`orders.paymentTiming.${paymentTiming}`)}
        </Link>
      </div>
    </div>
  );
}
