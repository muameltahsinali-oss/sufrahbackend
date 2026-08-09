"use client";

import { cn } from "../../ui/cn";
import {
  buildDeliveryAddress,
  formatElapsed,
  fulfillmentLabel,
  summarizeItems,
} from "../../../lib/orders/formatOrderMeta";
import { getPrimaryAction, getSecondaryActions } from "../../../lib/orders/workflow";

const STATUS_STYLES = {
  submitted: "bg-zinc-100 text-zinc-800",
  payment_pending: "bg-amber-100 text-amber-900",
  paid: "bg-blue-100 text-blue-900",
  preparing: "bg-orange-100 text-orange-900",
  ready: "bg-emerald-100 text-emerald-900",
  out_for_delivery: "bg-violet-100 text-violet-900",
  completed: "bg-green-100 text-green-900",
  cancelled: "bg-red-100 text-red-900",
};

export default function MobileOrderCard({
  order,
  menuSettings,
  t,
  locale,
  formatPrice,
  highlighted = false,
  busy = false,
  onOpen,
  onAction,
}) {
  const status = String(order?.status || "").toLowerCase();
  const statusLabel =
    t(`order.status.${status}`) === `order.status.${status}` ? status : t(`order.status.${status}`);
  const primary = getPrimaryAction(order, menuSettings);
  const cancelAction = getSecondaryActions(order, menuSettings).find((a) => a.status === "cancelled");
  const { lines, extra } = summarizeItems(order?.items, 2);
  const fulfillment = fulfillmentLabel(order?.fulfillment_type, t);
  const elapsed = formatElapsed(order?.created_at, locale, t);
  const address = buildDeliveryAddress(order);
  const note = String(order?.customer_note || order?.notes || "").trim();
  const name = String(order?.customer_name || t("orders.guest") || "ضيف").trim();
  const total = formatPrice?.(order?.total ?? order?.grand_total ?? 0) || "";

  return (
    <article
      className={cn(
        "rounded-2xl border bg-white p-3.5 shadow-sm transition active:scale-[0.995]",
        highlighted ? "border-brand ring-2 ring-brand/20" : "border-zinc-200",
      )}
    >
      <button type="button" className="w-full text-start" onClick={() => onOpen?.(order)}>
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate text-base font-bold text-zinc-900">{name}</p>
            <p className="mt-0.5 text-xs text-zinc-500">
              #{order?.id} · {fulfillment}
              {elapsed ? ` · ${elapsed}` : ""}
            </p>
          </div>
          <span
            className={cn(
              "shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold",
              STATUS_STYLES[status] || "bg-zinc-100 text-zinc-700",
            )}
          >
            {statusLabel}
          </span>
        </div>

        <ul className="mt-2 space-y-0.5">
          {lines.map((line) => (
            <li key={line.id || line.text} className="truncate text-sm text-zinc-700">
              {line.text}
            </li>
          ))}
          {extra > 0 ? <li className="text-xs font-semibold text-zinc-400">+{extra}</li> : null}
        </ul>

        {address ? <p className="mt-2 line-clamp-2 text-xs text-zinc-500">{address}</p> : null}
        {note ? <p className="mt-1 line-clamp-2 text-xs font-medium text-amber-800">ملاحظة: {note}</p> : null}

        <div className="mt-2 flex items-center justify-between">
          <p className="text-sm font-bold text-zinc-900">{total}</p>
          <span className="text-[11px] font-semibold text-brand">{t("orders.viewDetails") || "التفاصيل"}</span>
        </div>
      </button>

      <div className="mt-3 flex gap-2">
        {cancelAction ? (
          <button
            type="button"
            disabled={busy}
            onClick={() => onAction?.(order.id, cancelAction.status)}
            className="min-h-11 flex-1 rounded-xl border border-red-200 bg-red-50 text-sm font-bold text-red-700 disabled:opacity-50"
          >
            {t(cancelAction.i18nKey)}
          </button>
        ) : null}
        {primary ? (
          <button
            type="button"
            disabled={busy}
            onClick={() => onAction?.(order.id, primary.status)}
            className="min-h-11 flex-[1.4] rounded-xl bg-[color:var(--brand-red,#E11D2E)] text-sm font-bold text-white disabled:opacity-50"
          >
            {busy ? "…" : t(primary.i18nKey)}
          </button>
        ) : null}
      </div>
    </article>
  );
}
