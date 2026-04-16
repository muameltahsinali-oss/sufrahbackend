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
        "dark:border-white/10 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:ring-white/10",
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
        <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900/40 dark:bg-red-950/40 dark:text-red-200">
          {runtime.error}
        </div>
      ) : null}
      {!runtime.canPlace && runtime.checkoutHint ? (
        <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-900/40 dark:bg-amber-950/30 dark:text-amber-100">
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
          <FloatingInput
            id="cust-phone"
            label={t("checkout.phone")}
            value={runtime.phone}
            onChange={(e) => runtime.setPhone(e.target.value)}
          />
          <div role="radiogroup" aria-labelledby="checkout-order-type-label">
            <div id="checkout-order-type-label" className="mb-1 block text-xs font-semibold text-zinc-500 dark:text-zinc-400">
              {t("checkout.orderType")}
            </div>
            <div className="flex flex-wrap gap-2">
              {[
                { id: "delivery", label: t("checkout.delivery") },
                { id: "pickup", label: t("checkout.pickup") },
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
                      ? "border-zinc-900 bg-zinc-900 text-white dark:border-white dark:bg-white dark:text-zinc-900"
                      : "border-zinc-200 text-zinc-700 hover:bg-zinc-50 dark:border-white/10 dark:text-zinc-300 dark:hover:bg-white/5",
                  )}
                >
                  {o.label}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-zinc-500 dark:text-zinc-400">
              {runtime.fulfillmentType === "pickup" ? t("checkout.addressNote") : t("checkout.address")}
            </label>
            <Textarea
              value={runtime.address}
              onChange={(e) => runtime.setAddress(e.target.value)}
              placeholder={runtime.fulfillmentType === "pickup" ? t("checkout.phPickup") : t("checkout.phDelivery")}
            />
          </div>
          <FloatingInput
            id="cust-time"
            label={t("checkout.time")}
            value={runtime.requestedTime}
            onChange={(e) => runtime.setRequestedTime(e.target.value)}
          />
          <div>
            <label className="mb-1 block text-xs font-semibold text-zinc-500 dark:text-zinc-400">{t("checkout.note")}</label>
            <Textarea
              value={runtime.customerNote}
              onChange={(e) => runtime.setCustomerNote(e.target.value)}
              placeholder={t("checkout.notePlaceholder")}
            />
          </div>
        </div>

        <div className="space-y-3">
          <Card>
            <div className="p-4">
              <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{t("checkout.cart")}</div>
              <div className="mt-3 space-y-3">
                {runtime.cartLines.length === 0 ? (
                  <div className="text-sm text-zinc-600 dark:text-zinc-400">{t("checkout.cartEmpty")}</div>
                ) : (
                  <div className="max-h-[320px] space-y-3 overflow-auto pr-1">
                    {runtime.cartLines.map((l) => (
                      <div key={l.item.id} className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">{l.item.name}</div>
                          <div className="text-xs text-zinc-500 dark:text-zinc-400">
                            {runtime.formatMoney(l.item.price)} · {l.item.categoryName}
                          </div>
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                          <button
                            type="button"
                            className="h-9 w-9 rounded-[calc(var(--safrah-radius)-8px)] border border-zinc-200 text-sm transition hover:bg-zinc-50 dark:border-white/10 dark:hover:bg-white/10"
                            onClick={() => runtime.setQty(l.item.id, l.quantity - 1)}
                            disabled={runtime.placing}
                          >
                            −
                          </button>
                          <div className="w-8 text-center text-sm font-semibold text-zinc-900 dark:text-zinc-100">{l.quantity}</div>
                          <button
                            type="button"
                            className="h-9 w-9 rounded-[calc(var(--safrah-radius)-8px)] border border-zinc-200 text-sm transition hover:bg-zinc-50 dark:border-white/10 dark:hover:bg-white/10"
                            onClick={() => runtime.setQty(l.item.id, l.quantity + 1)}
                            disabled={runtime.placing}
                          >
                            +
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex items-center justify-between border-t border-zinc-200/70 pt-3 text-sm dark:border-white/10">
                  <div className="font-semibold text-zinc-900 dark:text-zinc-100">{t("checkout.total")}</div>
                  <div className="font-semibold text-zinc-900 dark:text-zinc-100">{runtime.formatMoney(runtime.cartTotal)}</div>
                </div>
              </div>
            </div>
          </Card>

          <div
            className={cn(
              "flex flex-wrap gap-2",
              "sticky bottom-0 z-[1] -mx-1 mt-2 border-t border-zinc-200/80 bg-white/95 px-1 pb-1 pt-3 backdrop-blur-sm dark:border-white/10 dark:bg-zinc-950/95 sm:static sm:z-0 sm:m-0 sm:border-0 sm:bg-transparent sm:p-0 sm:backdrop-blur-none",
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

