"use client";

import { Button } from "../../ui/Button";
import { cn } from "../../ui/cn";
import { fulfillmentLabel, formatOrderTimestamp, summarizeItems } from "../../../lib/orders/formatOrderMeta";
import { getPrimaryAction, getSecondaryActions } from "../../../lib/orders/workflow";
import OrderPrimaryAction from "./OrderPrimaryAction";
import OrderStatusStepper from "./OrderStatusStepper";

const STATUS_STYLES = {
  submitted: "bg-zinc-100 text-zinc-700",
  payment_pending: "bg-amber-50 text-amber-800 border-amber-100",
  paid: "bg-blue-50 text-blue-700 border-blue-100",
  preparing: "bg-orange-50 text-orange-800 border-orange-100",
  ready: "bg-emerald-50 text-emerald-800 border-emerald-100",
  out_for_delivery: "bg-violet-50 text-violet-800 border-violet-100",
  completed: "bg-green-50 text-green-700 border-green-100",
  cancelled: "bg-red-50 text-red-800 border-red-100",
};

function StatusPill({ status, label }) {
  const s = String(status || "").toLowerCase();
  const cls = STATUS_STYLES[s] || "bg-zinc-100 text-zinc-700";
  return (
    <span className={cn("inline-flex items-center rounded-md border border-transparent px-2 py-0.5 text-xs font-semibold", cls)}>
      {label}
    </span>
  );
}

export default function OrderCard({
  order,
  menuSettings,
  t,
  locale,
  formatPrice,
  highlighted = false,
  busy = false,
  compact = false,
  onDetails,
  onAction,
}) {
  const status = String(order.status || "").toLowerCase();
  const primary = getPrimaryAction(order, menuSettings);
  const secondary = getSecondaryActionCompact(order, menuSettings);
  const { lines, extra } = summarizeItems(order.items, compact ? 2 : 3);
  const fulfillment = fulfillmentLabel(order.fulfillment_type, t);
  const statusLabel = t(`order.status.${status}`) === `order.status.${status}` ? status : t(`order.status.${status}`);

  return (
    <div
      className={cn(
        "rounded-xl border border-zinc-200 bg-white p-4 sm:p-5",
        highlighted ? "ring-2 border-emerald-200 ring-emerald-500/30" : null,
        compact ? "shadow-sm" : null,
      )}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <div className="truncate text-sm font-semibold text-zinc-900">{order.customer_name || t("orders.customerFallback")}</div>
            <StatusPill status={status} label={statusLabel} />
            <span className="text-xs text-zinc-500">#{order.id}</span>
            <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] font-semibold text-zinc-600">{fulfillment}</span>
          </div>
          <div className="text-xs text-zinc-600">
            {order.phone}
            {order.address ? ` · ${order.address}` : ""}
          </div>
          <OrderStatusStepper order={order} menuSettings={menuSettings} t={t} />
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <OrderPrimaryAction action={primary} busy={busy} onAction={onAction} t={t} />
          <Button type="button" variant="secondary" size="sm" onClick={onDetails}>
            {t("common.details")}
          </Button>
          {secondary.map((action) => (
            <Button
              key={action.status}
              type="button"
              variant={action.danger ? "ghost" : "ghost"}
              size="sm"
              className={action.danger ? "text-red-700" : undefined}
              disabled={busy}
              onClick={() => onAction(action.status)}
            >
              {t(action.i18nKey)}
            </Button>
          ))}
        </div>
      </div>

      <div className={cn("mt-4 grid gap-3", compact ? "sm:grid-cols-1" : "sm:grid-cols-2")}>
        <div className="rounded-lg border border-zinc-200 bg-zinc-50 px-4 py-3">
          <div className="text-xs font-semibold text-zinc-700">{t("common.items")}</div>
          <div className="mt-2 space-y-1">
            {lines.length === 0 ? (
              <div className="text-sm text-zinc-600">{t("common.noItems")}</div>
            ) : (
              lines.map((line) => (
                <div key={line.id} className="truncate text-sm text-zinc-800">
                  {line.text}
                </div>
              ))
            )}
            {extra > 0 ? <div className="text-xs text-zinc-500">{t("orders.itemsMore", { count: extra })}</div> : null}
          </div>
        </div>

        <div className="rounded-lg border border-zinc-200 bg-white px-4 py-3">
          <div className="text-xs font-semibold text-zinc-700">{t("common.total")}</div>
          <div className="mt-2 text-2xl font-semibold tracking-tight text-zinc-900">{formatPrice(order.total)}</div>
          <div className="mt-1 text-xs text-zinc-500">{formatOrderTimestamp(order.created_at, locale)}</div>
        </div>
      </div>
    </div>
  );
}

function getSecondaryActionCompact(order, menuSettings) {
  const secondary = getSecondaryActions(order, menuSettings);
  return secondary.filter((a) => a.status === "cancelled").slice(0, 1);
}
