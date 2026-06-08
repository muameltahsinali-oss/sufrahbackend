"use client";

import { cn } from "../ui/cn";
import { Modal } from "../ui/Modal";
import { Card } from "../ui/Card";
import { Button } from "../ui/Button";
import { FloatingInput } from "../ui/FloatingInput";
import { useI18n } from "../../lib/i18n/useI18n";

function Textarea({ className = "", ...props }) {
  return (
    <textarea
      className={cn(
        "min-h-[72px] w-full resize-y sm:min-h-[96px] rounded-[var(--safrah-radius)] border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 shadow-sm outline-none placeholder:text-zinc-400 transition",
        "focus:border-zinc-300 focus:ring-2 focus:ring-zinc-900/10",
        className,
      )}
      {...props}
    />
  );
}

export default function CheckoutModal({ runtime }) {
  const { t } = useI18n();
  return (
    <Modal
      open={runtime.checkoutOpen && runtime.orderingEnabled}
      title={t("checkout.title")}
      description={t("checkout.subtitle")}
      onClose={() => {
        if (runtime.placing) return;
        runtime.setCheckoutOpen(false);
      }}
    >
      {runtime.error ? (
        <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {runtime.error}
        </div>
      ) : null}
      {!runtime.canPlace && runtime.checkoutHint ? (
        <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          {runtime.checkoutHint}
        </div>
      ) : null}
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-3">
          <FloatingInput
            id="cust-name"
            label={t("checkout.name")}
            value={runtime.customerName}
            onChange={(e) => runtime.setCustomerName(e.target.value)}
          />
          {runtime.fieldErrors?.customerName ? (
            <div className="-mt-2 text-xs text-red-600">{runtime.fieldErrors.customerName}</div>
          ) : null}
          <FloatingInput
            id="cust-phone"
            label={`${t("checkout.phone")} (${t("checkout.optional") || "اختياري"})`}
            value={runtime.phone}
            onChange={(e) => runtime.setPhone(e.target.value)}
          />
          {runtime.fieldErrors?.phone ? (
            <div className="-mt-2 text-xs text-red-600">{runtime.fieldErrors.phone}</div>
          ) : null}
          <div role="radiogroup" aria-labelledby="checkout-order-type-label">
            <div id="checkout-order-type-label" className="mb-1 block text-xs font-semibold text-zinc-500">
              {t("checkout.orderType")}
            </div>
            <div className="flex flex-wrap gap-2">
              {[
                { id: "counter_pickup", label: "الاستلام من الكاونتر" },
                { id: "takeaway", label: "سفري (Takeaway)" },
                { id: "table_delivery", label: "توصيل للطاولة" },
                { id: "delivery", label: t("checkout.delivery") },
                { id: "dine_in", label: t("checkout.dineIn") },
              ].map((o) => (
                <button
                  key={o.id}
                  type="button"
                  role="radio"
                  aria-checked={runtime.fulfillmentType === o.id}
                  onClick={() => runtime.setFulfillmentType(o.id)}
                  disabled={runtime.placing}
                  className={cn(
                    "min-h-11 rounded-[calc(var(--safrah-radius)-8px)] border px-3 py-2 text-sm font-medium transition",
                    runtime.fulfillmentType === o.id
                      ? "border-zinc-900 bg-zinc-900 text-white"
                      : "border-zinc-200 text-zinc-700 hover:bg-zinc-50",
                  )}
                >
                  {o.label}
                </button>
              ))}
            </div>
          </div>
          {runtime.fulfillmentType === "delivery" || runtime.fulfillmentType === "dine_in" || runtime.fulfillmentType === "table_delivery" ? (
            <div>
              <label className="mb-1 block text-xs font-semibold text-zinc-500">
                {runtime.fulfillmentType === "dine_in" || runtime.fulfillmentType === "table_delivery" ? t("checkout.tableNumber") : t("checkout.address")}
              </label>
              <Textarea
                value={runtime.address}
                onChange={(e) => runtime.setAddress(e.target.value)}
                placeholder={runtime.fulfillmentType === "dine_in" || runtime.fulfillmentType === "table_delivery" ? t("checkout.phTableNumber") : t("checkout.phDelivery")}
              />
              {runtime.fieldErrors?.address ? (
                <div className="mt-1 text-xs text-red-600">{runtime.fieldErrors.address}</div>
              ) : null}
            </div>
          ) : null}
          <FloatingInput
            id="cust-time"
            label={t("checkout.time")}
            value={runtime.requestedTime}
            onChange={(e) => runtime.setRequestedTime(e.target.value)}
          />
          {runtime.fieldErrors?.requestedTime ? (
            <div className="-mt-2 text-xs text-red-600">{runtime.fieldErrors.requestedTime}</div>
          ) : null}
          <div>
            <label className="mb-1 block text-xs font-semibold text-zinc-500">{t("checkout.note")} ({t("checkout.optional") || "اختياري"})</label>
            <Textarea
              value={runtime.customerNote}
              onChange={(e) => runtime.setCustomerNote(e.target.value)}
              placeholder={t("checkout.notePlaceholder")}
            />
            {runtime.fieldErrors?.customerNote ? (
              <div className="mt-1 text-xs text-red-600">{runtime.fieldErrors.customerNote}</div>
            ) : null}
          </div>
        </div>

        <div className="space-y-3">
          <Card>
            <div className="p-4">
              <div className="text-sm font-semibold text-zinc-900">{t("checkout.cart")}</div>
              <div className="mt-3 space-y-3">
                {runtime.cartLines.length === 0 ? (
                  <div className="text-sm text-zinc-600">{t("checkout.cartEmpty")}</div>
                ) : (
                  <div className="max-h-[320px] space-y-3 overflow-auto pr-1">
                    {runtime.cartLines.map((l) => (
                      <div key={l.id} className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="truncate text-sm font-semibold text-zinc-900">{l.item.name}</div>
                          {(l.optionSelections ?? []).length ? (
                            <div className="mt-0.5 text-[11px] text-zinc-500">
                              {(l.optionSelections ?? []).map((opt) => opt.name).join(" · ")}
                            </div>
                          ) : null}
                          {(l.preferenceSelections ?? []).length ? (
                            <div className="mt-0.5 text-[11px] text-zinc-500">
                              {(l.preferenceSelections ?? [])
                                .map((entry) => {
                                  if (entry.text) return `${entry.groupName}: ${entry.text}`;
                                  return `${entry.groupName}: ${(entry.values ?? []).join(" / ")}`;
                                })
                                .join(" · ")}
                            </div>
                          ) : null}
                          <div className="text-xs text-zinc-500">
                            {runtime.formatMoney(l.unitPrice)} · {l.item.categoryName}
                          </div>
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                          <button
                            type="button"
                            className="h-9 w-9 rounded-[calc(var(--safrah-radius)-8px)] border border-zinc-200 text-sm transition hover:bg-zinc-50"
                            onClick={() => runtime.setQty(l.id, l.quantity - 1)}
                            disabled={runtime.placing}
                          >
                            −
                          </button>
                          <div className="w-8 text-center text-sm font-semibold text-zinc-900">{l.quantity}</div>
                          <button
                            type="button"
                            className="h-9 w-9 rounded-[calc(var(--safrah-radius)-8px)] border border-zinc-200 text-sm transition hover:bg-zinc-50"
                            onClick={() => runtime.setQty(l.id, l.quantity + 1)}
                            disabled={runtime.placing}
                          >
                            +
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex items-center justify-between border-t border-zinc-200/70 pt-3 text-sm">
                  <div className="font-semibold text-zinc-900">{t("checkout.total")}</div>
                  <div className="font-semibold text-zinc-900">{runtime.formatMoney(runtime.cartTotal)}</div>
                </div>
              </div>
            </div>
          </Card>

          <div
            className={cn(
              "flex flex-wrap gap-2",
              "sticky bottom-0 z-[1] -mx-1 mt-2 border-t border-zinc-200/80 bg-white/95 px-1 pb-1 pt-3 backdrop-blur-sm sm:static sm:z-0 sm:m-0 sm:border-0 sm:bg-transparent sm:p-0 sm:backdrop-blur-none",
            )}
          >
            <Button
              variant="secondary"
              type="button"
              onClick={runtime.clearCart}
              disabled={runtime.placing || runtime.cartLines.length === 0}
            >
              {t("checkout.clear")}
            </Button>
            <button
              type="button"
              onClick={runtime.placeOrder}
              disabled={!runtime.canPlace}
              aria-busy={runtime.placing ? "true" : "false"}
              className={cn(
                "inline-flex h-10 min-h-[44px] flex-1 items-center justify-center rounded-[calc(var(--safrah-radius)-6px)] px-4 text-sm font-semibold text-white transition sm:flex-initial",
                "focus-visible:outline-none focus-visible:ring-2 disabled:opacity-50",
                "hover:opacity-95",
              )}
              style={{ background: "var(--safrah-primary)" }}
            >
              {runtime.placing ? t("checkout.placing") : t("checkout.place")}
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

