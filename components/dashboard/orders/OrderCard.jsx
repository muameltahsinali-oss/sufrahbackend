"use client";

import { Button } from "../../ui/Button";
import { cn } from "../../ui/cn";
import {
  buildDeliveryAddress,
  formatElapsed,
  formatOrderTimestamp,
  fulfillmentLabel,
  hasKitchenAlert,
  summarizeItems,
} from "../../../lib/orders/formatOrderMeta";
import { printOrderDocument } from "../../../lib/orders/printOrder";
import { getNextStepHint, getPrimaryAction, getSecondaryActions } from "../../../lib/orders/workflow";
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
  menuPhone,
  menuWhatsapp,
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
  const nextHint = getNextStepHint(order, menuSettings);
  const secondary = getSecondaryActions(order, menuSettings).filter((a) => a.status === "cancelled").slice(0, 1);
  const { lines, extra } = summarizeItems(order.items, compact ? 2 : 3);
  const fulfillment = fulfillmentLabel(order.fulfillment_type, t);
  const statusLabel = t(`order.status.${status}`) === `order.status.${status}` ? status : t(`order.status.${status}`);
  const elapsed = formatElapsed(order.created_at, locale, t);
  const deliveryAddress = buildDeliveryAddress(order);
  const kitchenAlert = hasKitchenAlert(order);
  const note = String(order.customer_note || order.notes || "").trim();
  const requestedTime = String(order.requested_time || "").trim();
  const deliveryFee = Number(order.delivery_fee) || 0;

  function handleKitchenPrint(e) {
    e.stopPropagation();
    printOrderDocument({
      order,
      mode: "kitchen",
      t,
      locale,
      formatPrice,
      menuPhone,
      menuWhatsapp,
    });
  }

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onDetails}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onDetails?.();
        }
      }}
      className={cn(
        "cursor-pointer rounded-xl border border-zinc-200 bg-white p-4 sm:p-5 transition hover:border-zinc-300 hover:shadow-sm",
        highlighted ? "ring-2 border-emerald-200 ring-emerald-500/30" : null,
        compact ? "shadow-sm" : null,
      )}
    >
      <div className="space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <div className="truncate text-sm font-semibold text-zinc-900">{order.customer_name || t("orders.customerFallback")}</div>
              <StatusPill status={status} label={statusLabel} />
              <span className="text-xs text-zinc-500">#{order.id}</span>
              <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] font-semibold text-zinc-600">{fulfillment}</span>
              {elapsed ? <span className="text-[10px] font-medium text-zinc-500">{elapsed}</span> : null}
            </div>
            <div className="text-xs text-zinc-600">
              {order.phone ? <span dir="ltr">{order.phone}</span> : null}
              {deliveryAddress ? ` · ${deliveryAddress}` : order.address ? ` · ${order.address}` : ""}
            </div>
            <OrderStatusStepper order={order} menuSettings={menuSettings} t={t} nextHint={nextHint} />
          </div>
          <button
            type="button"
            onClick={handleKitchenPrint}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-800"
            aria-label={t("orders.print.kitchen")}
            title={t("orders.print.kitchen")}
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
              <path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" strokeLinecap="round" />
              <path d="M6 14h12v8H6z" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        {(kitchenAlert || lines.length > 0) && (
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-lg border border-zinc-200 bg-zinc-50 px-4 py-3">
              <div className="text-xs font-semibold text-zinc-700">{t("common.items")}</div>
              <div className="mt-2 space-y-1.5">
                {lines.length === 0 ? (
                  <div className="text-sm text-zinc-600">{t("common.noItems")}</div>
                ) : (
                  lines.map((line) => (
                    <div key={line.id} className={cn("text-sm text-zinc-800", line.hasExtras ? "leading-snug" : "truncate")}>
                      {line.text}
                    </div>
                  ))
                )}
                {extra > 0 ? <div className="text-xs text-zinc-500">{t("orders.itemsMore", { count: extra })}</div> : null}
              </div>
            </div>

            <div className="space-y-2">
              {note ? (
                <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
                  <span className="font-semibold">{t("common.note")}: </span>
                  {note}
                </div>
              ) : null}
              {requestedTime ? (
                <div className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-700">
                  <span className="font-semibold">{t("common.preferredTime")}: </span>
                  {requestedTime}
                </div>
              ) : null}
              <div className="rounded-lg border border-zinc-200 bg-white px-4 py-3">
                <div className="text-xs font-semibold text-zinc-700">{t("common.total")}</div>
                <div className="mt-1 text-xl font-semibold tracking-tight text-zinc-900">{formatPrice(order.total)}</div>
                {deliveryFee > 0 ? (
                  <div className="mt-0.5 text-xs text-zinc-500">
                    {t("checkout.deliveryFee")}: {formatPrice(deliveryFee)}
                  </div>
                ) : null}
                <div className="mt-1 text-xs text-zinc-500">{formatOrderTimestamp(order.created_at, locale)}</div>
              </div>
            </div>
          </div>
        )}

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between" onClick={(e) => e.stopPropagation()}>
          <OrderPrimaryAction
            action={primary}
            busy={busy}
            onAction={onAction}
            t={t}
            className="w-full sm:w-auto"
          />
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="secondary" size="sm" className="flex-1 sm:flex-none" onClick={onDetails}>
              {t("common.details")}
            </Button>
            {secondary.map((action) => (
              <Button
                key={action.status}
                type="button"
                variant="ghost"
                size="sm"
                className="text-red-700"
                disabled={busy}
                onClick={() => onAction(action.status)}
              >
                {t(action.i18nKey)}
              </Button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
