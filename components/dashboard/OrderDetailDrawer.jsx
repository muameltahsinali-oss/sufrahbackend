"use client";

import { useEffect, useRef } from "react";
import { cn } from "../ui/cn";
import { Button } from "../ui/Button";
import { canTransition } from "../../lib/orderWorkflow";
import { useI18n } from "../../lib/i18n/useI18n";
import { formatMenuCurrency } from "../../lib/currencyFormat";

/**
 * @param {object} props
 * @param {boolean} props.open
 * @param {object | null} props.order
 * @param {() => void} props.onClose
 * @param {(orderId: string|number, next: string) => void} props.onStatusChange
 * @param {string | number | null} props.busyId
 */
export default function OrderDetailDrawer({ open, order, onClose, onStatusChange, busyId }) {
  const printRef = useRef(null);
  const { t, locale } = useI18n();
  const priceLocale = locale === "ar" ? "ar" : "en";
  function formatPrice(value) {
    return formatMenuCurrency(value, "IQD", priceLocale);
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open || !order) return null;

  const id = order.id;
  const st = String(order.status || "").toLowerCase();
  const busy = busyId != null && String(busyId) === String(id);

  function statusLabelLoc(s) {
    const k = String(s || "").toLowerCase();
    const key = `order.status.${k}`;
    const tr = t(key);
    return tr === key ? s : tr;
  }

  function printOrder() {
    const w = window.open("", "_blank", "width=720,height=900");
    if (!w) return;
    const el = printRef.current;
    if (!el) return;
    w.document.write(`<!DOCTYPE html><html><head><title>${t("orders.drawer.title", { id })}</title>
      <style>
        body{font-family:system-ui,sans-serif;padding:24px;color:#111}
        h1{font-size:18px;margin:0 0 8px}
        .muted{color:#666;font-size:13px}
        table{width:100%;border-collapse:collapse;margin-top:16px}
        th,td{text-align:start;padding:8px;border-bottom:1px solid #eee;font-size:14px}
        .total{font-size:18px;font-weight:700;margin-top:16px}
      </style></head><body>`);
    w.document.write(el.innerHTML);
    w.document.write("</body></html>");
    w.document.close();
    w.focus();
    w.print();
    w.close();
  }

  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/40 backdrop-blur-[2px]" aria-hidden onClick={onClose} />
      <div
        className={cn(
          "fixed inset-y-0 end-0 z-50 flex w-full max-w-lg flex-col border-s border-zinc-200 bg-white shadow-2xl transition-transform duration-200 ease-out",
        )}
        role="dialog"
        aria-modal="true"
        aria-labelledby="order-drawer-title"
      >
        <div className="flex items-center justify-between gap-3 border-b border-zinc-200 px-4 py-3">
          <div className="min-w-0">
            <h2 id="order-drawer-title" className="truncate text-base font-semibold text-zinc-900">
              {t("orders.drawer.title", { id })}
            </h2>
            <p className="text-xs text-zinc-500">{statusLabelLoc(st)}</p>
          </div>
          <div className="flex shrink-0 gap-2">
            <Button type="button" variant="secondary" className="text-xs" onClick={printOrder}>
              {t("common.print")}
            </Button>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-zinc-600 hover:bg-zinc-100"
              aria-label={t("orders.drawer.close")}
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden>
                <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </button>
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-4">
          <div ref={printRef} className="space-y-4">
            <div>
              <h3 className="text-sm font-semibold text-zinc-900">{t("orders.drawer.customer")}</h3>
              <dl className="mt-2 space-y-1 text-sm text-zinc-700">
                <div>
                  <dt className="text-xs text-zinc-500">{t("common.name")}</dt>
                  <dd>{order.customer_name || "—"}</dd>
                </div>
                <div>
                  <dt className="text-xs text-zinc-500">{t("common.phone")}</dt>
                  <dd dir="ltr" className="text-end sm:text-start">
                    {order.phone || "—"}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-zinc-500">{t("common.address")}</dt>
                  <dd>{order.address || "—"}</dd>
                </div>
                {order.address_detail ? (
                  <div>
                    <dt className="text-xs text-zinc-500">{t("checkout.addressDetail")}</dt>
                    <dd className="whitespace-pre-wrap">{order.address_detail}</dd>
                  </div>
                ) : null}
                {order.delivery_neighborhood_name || order.delivery_governorate_name ? (
                  <div>
                    <dt className="text-xs text-zinc-500">{t("checkout.neighborhood")}</dt>
                    <dd>
                      {[order.delivery_neighborhood_name, order.delivery_governorate_name]
                        .filter(Boolean)
                        .join(" · ")}
                    </dd>
                  </div>
                ) : null}
                {order.customer_note || order.notes ? (
                  <div>
                    <dt className="text-xs text-zinc-500">{t("common.note")}</dt>
                    <dd className="whitespace-pre-wrap">{order.customer_note || order.notes}</dd>
                  </div>
                ) : null}
                {order.fulfillment_type ? (
                  <div>
                    <dt className="text-xs text-zinc-500">{t("common.fulfillment")}</dt>
                    <dd>
                      {order.fulfillment_type === "delivery"
                        ? t("checkout.delivery")
                        : order.fulfillment_type === "table_delivery"
                          ? t("checkout.table")
                          : t("checkout.pickup")}
                    </dd>
                  </div>
                ) : null}
                {order.requested_time ? (
                  <div>
                    <dt className="text-xs text-zinc-500">{t("common.preferredTime")}</dt>
                    <dd>{order.requested_time}</dd>
                  </div>
                ) : null}
                <div>
                  <dt className="text-xs text-zinc-500">{t("common.created")}</dt>
                  <dd>{order.created_at ? new Date(order.created_at).toLocaleString() : "—"}</dd>
                </div>
              </dl>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-zinc-900">{t("common.items")}</h3>
              <div className="mt-2 overflow-hidden rounded-xl border border-zinc-200">
                <table className="w-full text-sm">
                  <thead className="bg-zinc-50 text-xs text-zinc-600">
                    <tr>
                      <th className="px-3 py-2 text-start">{t("orders.drawer.thItem")}</th>
                      <th className="px-3 py-2 text-center">{t("orders.drawer.thQty")}</th>
                      <th className="px-3 py-2 text-end">{t("orders.drawer.thLine")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(order.items ?? []).length === 0 ? (
                      <tr>
                        <td colSpan={3} className="px-3 py-4 text-center text-zinc-500">
                          {t("common.noItems")}
                        </td>
                      </tr>
                    ) : (
                      (order.items ?? []).map((it) => (
                        <tr key={it.id ?? `${it.name}-${it.quantity}`} className="border-t border-zinc-100">
                          <td className="px-3 py-2 font-medium text-zinc-900">
                            <div>{it.name}</div>
                            {(it.option_selections ?? []).length ? (
                              <div className="mt-1 text-xs font-normal text-zinc-500">
                                {(it.option_selections ?? []).map((opt) => `${opt.group_name}: ${opt.name}`).join(" · ")}
                              </div>
                            ) : null}
                          </td>
                          <td className="px-3 py-2 text-center">{it.quantity}</td>
                          <td className="px-3 py-2 text-end font-medium">{formatPrice(it.line_total)}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
              <div className="mt-3 space-y-1 text-sm">
                {Number(order.delivery_fee) > 0 ? (
                  <div className="flex justify-between text-zinc-600">
                    <span>{t("checkout.deliveryFee")}</span>
                    <span>{formatPrice(order.delivery_fee)}</span>
                  </div>
                ) : null}
                <div className="flex justify-between text-base font-semibold text-zinc-900">
                  <span>{t("common.total")}</span>
                  <span>{formatPrice(order.total)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-zinc-200 p-4">
            <div className="flex flex-wrap gap-2">
              {canTransition(st, "payment_pending") ? (
                <Button type="button" disabled={busy} onClick={() => onStatusChange(id, "payment_pending")}>
                  قيد الدفع
                </Button>
              ) : null}
              {canTransition(st, "paid") ? (
                <Button type="button" variant="secondary" disabled={busy} onClick={() => onStatusChange(id, "paid")}>
                  تم الدفع
                </Button>
              ) : null}
              {canTransition(st, "preparing") ? (
                <Button type="button" variant="secondary" disabled={busy} onClick={() => onStatusChange(id, "preparing")}>
                  قيد التحضير
                </Button>
              ) : null}
              {canTransition(st, "ready") ? (
                <Button type="button" variant="secondary" disabled={busy} onClick={() => onStatusChange(id, "ready")}>
                  جاهز
                </Button>
              ) : null}
              {canTransition(st, "completed") ? (
                <Button type="button" disabled={busy} onClick={() => onStatusChange(id, "completed")}>
                  مكتمل
                </Button>
              ) : null}
              {canTransition(st, "cancelled") ? (
                <Button type="button" variant="ghost" className="text-red-700" disabled={busy} onClick={() => onStatusChange(id, "cancelled")}>
                  إلغاء
                </Button>
              ) : null}
            </div>
        </div>
      </div>
    </>
  );
}
