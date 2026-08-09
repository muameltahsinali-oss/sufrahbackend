"use client";

import {
  buildDeliveryAddress,
  formatOrderTimestamp,
  fulfillmentLabel,
  formatItemLine,
} from "../../../lib/orders/formatOrderMeta";
import { getPrimaryAction, getSecondaryActions } from "../../../lib/orders/workflow";

export default function MobileOrderDetailSheet({
  order,
  open,
  onClose,
  menuSettings,
  t,
  locale,
  formatPrice,
  busy,
  onAction,
}) {
  if (!open || !order) return null;

  const status = String(order.status || "").toLowerCase();
  const statusLabel =
    t(`order.status.${status}`) === `order.status.${status}` ? status : t(`order.status.${status}`);
  const primary = getPrimaryAction(order, menuSettings);
  const cancelAction = getSecondaryActions(order, menuSettings).find((a) => a.status === "cancelled");
  const items = Array.isArray(order.items) ? order.items : [];
  const address = buildDeliveryAddress(order);
  const note = String(order.customer_note || order.notes || "").trim();
  const phone = String(order.phone || order.customer_phone || "").trim();

  return (
    <div className="fixed inset-0 z-[60] flex flex-col justify-end bg-black/40" role="dialog" aria-modal="true">
      <button type="button" className="flex-1" aria-label="إغلاق" onClick={onClose} />
      <div
        className="max-h-[85dvh] overflow-y-auto rounded-t-3xl bg-white px-4 pb-6 pt-3 shadow-2xl"
        style={{ paddingBottom: "max(1.25rem, env(safe-area-inset-bottom))" }}
      >
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-zinc-200" />
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-zinc-900">{order.customer_name || "ضيف"}</h2>
            <p className="mt-0.5 text-xs text-zinc-500">
              #{order.id} · {fulfillmentLabel(order.fulfillment_type, t)} · {statusLabel}
            </p>
            <p className="mt-0.5 text-xs text-zinc-400">{formatOrderTimestamp(order.created_at, locale)}</p>
          </div>
          <button type="button" onClick={onClose} className="rounded-full bg-zinc-100 px-3 py-1.5 text-xs font-bold text-zinc-600">
            إغلاق
          </button>
        </div>

        {phone ? (
          <a
            href={`tel:${phone}`}
            className="mt-3 flex min-h-11 items-center justify-center rounded-xl bg-zinc-900 text-sm font-bold text-white"
            dir="ltr"
          >
            اتصال {phone}
          </a>
        ) : null}

        <div className="mt-4 space-y-2">
          <p className="text-xs font-bold uppercase tracking-wide text-zinc-400">الأصناف</p>
          <ul className="space-y-2">
            {items.map((it) => (
              <li key={it.id || formatItemLine(it)} className="rounded-xl bg-zinc-50 px-3 py-2 text-sm text-zinc-800">
                {formatItemLine(it)}
              </li>
            ))}
          </ul>
        </div>

        {address ? (
          <div className="mt-4">
            <p className="text-xs font-bold uppercase tracking-wide text-zinc-400">العنوان</p>
            <p className="mt-1 text-sm text-zinc-700">{address}</p>
          </div>
        ) : null}

        {note ? (
          <div className="mt-4 rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-900">
            <span className="font-bold">ملاحظة: </span>
            {note}
          </div>
        ) : null}

        <p className="mt-4 text-base font-bold text-zinc-900">
          الإجمالي: {formatPrice?.(order.total ?? order.grand_total ?? 0)}
        </p>

        <div className="mt-4 flex gap-2">
          {cancelAction ? (
            <button
              type="button"
              disabled={busy}
              onClick={() => onAction?.(order.id, cancelAction.status)}
              className="min-h-12 flex-1 rounded-2xl border border-red-200 bg-red-50 text-sm font-bold text-red-700 disabled:opacity-50"
            >
              {t(cancelAction.i18nKey)}
            </button>
          ) : null}
          {primary ? (
            <button
              type="button"
              disabled={busy}
              onClick={() => onAction?.(order.id, primary.status)}
              className="min-h-12 flex-[1.5] rounded-2xl bg-[color:var(--brand-red,#E11D2E)] text-sm font-bold text-white disabled:opacity-50"
            >
              {busy ? "…" : t(primary.i18nKey)}
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
