"use client";

import { useEffect } from "react";
import { cn } from "../ui/cn";
import { Button } from "../ui/Button";
import { useI18n } from "../../lib/i18n/useI18n";
import { formatMenuCurrency } from "../../lib/currencyFormat";
import { buildDeliveryAddress, fulfillmentLabel, formatOrderTimestamp } from "../../lib/orders/formatOrderMeta";
import { printOrderDocument } from "../../lib/orders/printOrder";
import {
  getNextStepHint,
  getPrimaryAction,
  getSecondaryActions,
} from "../../lib/orders/workflow";
import OrderPrimaryAction from "./orders/OrderPrimaryAction";
import OrderStatusStepper from "./orders/OrderStatusStepper";

function normalizeWaNumber(raw) {
  const digits = String(raw || "").replace(/\D/g, "");
  return digits || "";
}

export default function OrderDetailDrawer({
  open,
  order,
  menuSettings,
  menuPhone,
  menuWhatsapp,
  currency = "IQD",
  onClose,
  onStatusChange,
  busyId,
}) {
  const { t, locale } = useI18n();
  const priceLocale = locale === "ar" ? "ar" : "en";

  function formatPrice(value) {
    return formatMenuCurrency(value, currency, priceLocale);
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
  const status = String(order.status || "").toLowerCase();
  const busy = busyId != null && String(busyId) === String(id);
  const primary = getPrimaryAction(order, menuSettings);
  const nextHint = getNextStepHint(order, menuSettings);
  const secondary = getSecondaryActions(order, menuSettings).filter((a) => a.status !== "cancelled");
  const cancelAction = getSecondaryActions(order, menuSettings).find((a) => a.status === "cancelled");
  const statusLabel = t(`order.status.${status}`) === `order.status.${status}` ? status : t(`order.status.${status}`);
  const deliveryAddress = buildDeliveryAddress(order) || order.address || "";
  const customerPhone = String(order.phone || "").trim();
  const waPhone = normalizeWaNumber(menuWhatsapp || menuPhone);

  const timeline = [
    { key: "created", label: t("orders.timeline.created"), at: order.created_at },
    { key: "paid", label: t("orders.timeline.paid"), at: order.paid_at },
    { key: "ready", label: t("orders.timeline.ready"), at: order.ready_at },
    { key: "completed", label: t("orders.timeline.completed"), at: order.completed_at },
  ].filter((entry) => entry.at);

  async function copyAddress() {
    if (!deliveryAddress || typeof navigator === "undefined") return;
    try {
      await navigator.clipboard.writeText(deliveryAddress);
    } catch {
      /* ignore */
    }
  }

  function handlePrint(mode) {
    printOrderDocument({
      order,
      mode,
      t,
      locale,
      formatPrice,
      menuPhone,
      menuWhatsapp,
    });
  }

  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/40 backdrop-blur-[2px]" aria-hidden onClick={onClose} />
      <div
        className={cn(
          "fixed inset-y-0 end-0 z-50 flex w-full max-w-lg flex-col border-s border-zinc-200 bg-white shadow-2xl",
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
            <p className="text-xs text-zinc-500">{statusLabel}</p>
            {order.tracking_id ? (
              <p className="text-[11px] text-zinc-400">{t("orders.trackingId")}: {order.tracking_id}</p>
            ) : null}
          </div>
          <div className="flex shrink-0 gap-2">
            <Button type="button" variant="secondary" className="text-xs" onClick={() => handlePrint("kitchen")}>
              {t("orders.print.kitchen")}
            </Button>
            <Button type="button" variant="secondary" className="text-xs" onClick={() => handlePrint("receipt")}>
              {t("orders.print.receipt")}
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
          <div className="mb-4">
            <OrderStatusStepper order={order} menuSettings={menuSettings} t={t} nextHint={nextHint} />
          </div>

          {(customerPhone || deliveryAddress || waPhone) && (
            <div className="mb-4 flex flex-wrap gap-2">
              {customerPhone ? (
                <a
                  href={`tel:${customerPhone}`}
                  className="inline-flex h-9 items-center rounded-lg border border-zinc-200 bg-white px-3 text-xs font-semibold text-zinc-800 transition hover:bg-zinc-50"
                >
                  {t("orders.quick.call")}
                </a>
              ) : null}
              {customerPhone && waPhone ? (
                <a
                  href={`https://wa.me/${waPhone}?text=${encodeURIComponent(`${t("orders.drawer.title", { id })} · ${customerPhone}`)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-9 items-center rounded-lg border border-zinc-200 bg-white px-3 text-xs font-semibold text-zinc-800 transition hover:bg-zinc-50"
                >
                  {t("orders.quick.whatsapp")}
                </a>
              ) : null}
              {deliveryAddress ? (
                <Button type="button" variant="secondary" size="sm" onClick={() => void copyAddress()}>
                  {t("orders.quick.copyAddress")}
                </Button>
              ) : null}
            </div>
          )}

          {timeline.length ? (
            <div className="mb-4 rounded-xl border border-zinc-200 bg-zinc-50 p-3">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-zinc-500">{t("orders.timeline.title")}</h3>
              <ol className="mt-2 space-y-2">
                {timeline.map((entry) => (
                  <li key={entry.key} className="flex items-center justify-between gap-3 text-sm">
                    <span className="text-zinc-700">{entry.label}</span>
                    <span className="text-xs text-zinc-500">{formatOrderTimestamp(entry.at, locale)}</span>
                  </li>
                ))}
              </ol>
            </div>
          ) : null}

          <div className="space-y-4">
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
                  <dd>{deliveryAddress || "—"}</dd>
                </div>
                {order.customer_note || order.notes ? (
                  <div>
                    <dt className="text-xs text-zinc-500">{t("common.note")}</dt>
                    <dd className="whitespace-pre-wrap">{order.customer_note || order.notes}</dd>
                  </div>
                ) : null}
                {order.fulfillment_type ? (
                  <div>
                    <dt className="text-xs text-zinc-500">{t("common.fulfillment")}</dt>
                    <dd>{fulfillmentLabel(order.fulfillment_type, t)}</dd>
                  </div>
                ) : null}
                {order.requested_time ? (
                  <div>
                    <dt className="text-xs text-zinc-500">{t("common.preferredTime")}</dt>
                    <dd>{order.requested_time}</dd>
                  </div>
                ) : null}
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
                        <tr key={it.id ?? `${it.name}-${it.quantity}`} className="border-t border-zinc-100 align-top">
                          <td className="px-3 py-2 font-medium text-zinc-900">
                            <div>{it.name}</div>
                            {(it.option_selections ?? []).length ? (
                              <div className="mt-1 text-xs font-normal text-zinc-500">
                                {(it.option_selections ?? []).map((opt) => `${opt.group_name}: ${opt.name}`).join(" · ")}
                              </div>
                            ) : null}
                            {(it.preference_selections ?? []).length ? (
                              <div className="mt-1 text-xs font-normal text-zinc-500">
                                {(it.preference_selections ?? []).map((pref) => {
                                  if (pref.text) return `${pref.group_name}: ${pref.text}`;
                                  const values = Array.isArray(pref.values)
                                    ? pref.values.map((v) => v.name || v.value).filter(Boolean).join(", ")
                                    : "";
                                  return values ? `${pref.group_name}: ${values}` : "";
                                }).filter(Boolean).join(" · ")}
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
            <OrderPrimaryAction action={primary} busy={busy} onAction={(next) => onStatusChange(id, next)} t={t} />
            {secondary.map((action) => (
              <Button
                key={action.status}
                type="button"
                variant="secondary"
                disabled={busy}
                onClick={() => onStatusChange(id, action.status)}
              >
                {t(action.i18nKey)}
              </Button>
            ))}
            {cancelAction ? (
              <Button
                type="button"
                variant="ghost"
                className="text-red-700"
                disabled={busy}
                onClick={() => onStatusChange(id, cancelAction.status)}
              >
                {t(cancelAction.i18nKey)}
              </Button>
            ) : null}
          </div>
        </div>
      </div>
    </>
  );
}
