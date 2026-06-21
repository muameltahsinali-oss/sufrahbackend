"use client";

import { Button } from "../../ui/Button";
import { cn } from "../../ui/cn";
import RealtimeStatusIndicator from "../RealtimeStatusIndicator";

export default function OrdersHeader({ t, loading, hasOrders, onRefresh, settingsHref }) {
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="truncate text-lg font-semibold tracking-tight text-zinc-900">{t("orders.title")}</h1>
        <p className="text-sm text-zinc-600">{t("orders.subtitle")}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <RealtimeStatusIndicator />
        {settingsHref ? (
          <Button type="button" variant="ghost" size="sm" onClick={() => window.location.assign(settingsHref)}>
            {t("orders.paymentTiming.label")}
          </Button>
        ) : null}
        <Button type="button" variant="secondary" size="sm" onClick={onRefresh} disabled={loading && !hasOrders}>
          {t("common.refresh")}
        </Button>
      </div>
    </div>
  );
}
