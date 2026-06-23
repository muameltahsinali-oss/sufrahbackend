"use client";

import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { cn } from "../ui/cn";
import { useI18n } from "../../lib/i18n/useI18n";
import { useClientMounted } from "../../lib/hooks/useClientMounted";
import { governorateLabel, neighborhoodLabel } from "../../lib/geo/iraqLocations";
import { resolveAssetUrl } from "../../lib/api/assetUrl";
import { ArrowRight, Check, MessageCircle, ShoppingBag, Trash2 } from "lucide-react";

function FulfillmentChip({ active, label, onClick, theme }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex-1 min-w-[96px] rounded-xl px-3 py-2.5 text-xs font-bold transition-all active:scale-[0.98]"
      style={
        active
          ? { backgroundColor: theme.primary, color: theme.onPrimary, boxShadow: `0 8px 20px ${theme.primaryGlow}` }
          : { backgroundColor: theme.surfaceMuted, color: theme.textMuted, border: `1px solid ${theme.border}` }
      }
    >
      {label}
    </button>
  );
}

function CheckoutSuccessView({ runtime, theme, t, onDone }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-6 py-10 text-center">
      <div
        className="mb-6 flex h-20 w-20 items-center justify-center rounded-full"
        style={{ backgroundColor: theme.primarySoft, boxShadow: `0 0 0 8px ${theme.primarySoft}` }}
      >
        <div
          className="flex h-14 w-14 items-center justify-center rounded-full"
          style={{ backgroundColor: theme.primary, color: theme.onPrimary }}
        >
          <Check className="h-7 w-7" strokeWidth={3} />
        </div>
      </div>
      <h2 className="text-xl font-black mb-2" style={{ color: theme.text }}>
        {t("checkout.successTitle")}
      </h2>
      <p className="text-sm leading-relaxed mb-6 max-w-xs" style={{ color: theme.textMuted }}>
        {t("checkout.successMsg")}
      </p>
      {runtime.lastOrderId ? (
        <div
          className="mb-6 rounded-2xl px-4 py-3 text-xs font-bold"
          style={{ backgroundColor: theme.surfaceMuted, color: theme.textMuted, border: `1px solid ${theme.border}` }}
        >
          {t("checkout.orderRef")}: <span style={{ color: theme.text }}>#{runtime.lastOrderId}</span>
        </div>
      ) : null}
      {runtime.waLink ? (
        <a
          href={runtime.waLink}
          target="_blank"
          rel="noopener noreferrer"
          className="mb-3 inline-flex w-full max-w-xs items-center justify-center gap-2 rounded-2xl px-4 py-3.5 text-sm font-bold transition active:scale-[0.98]"
          style={{ backgroundColor: "#25D366", color: "#FFFFFF" }}
        >
          <MessageCircle className="h-5 w-5" />
          {t("checkout.successWhatsapp")}
        </a>
      ) : null}
      <button
        type="button"
        onClick={onDone}
        className="w-full max-w-xs rounded-2xl px-4 py-4 text-sm font-black transition active:scale-[0.98]"
        style={{ backgroundColor: theme.primary, color: theme.onPrimary, boxShadow: `0 10px 28px ${theme.primaryGlow}` }}
      >
        {t("checkout.successContinue")}
      </button>
    </div>
  );
}

export default function CheckoutModal({ runtime }) {
  const { t, locale, dir } = useI18n();
  const mounted = useClientMounted();
  const theme = runtime.checkoutTheme;

  useEffect(() => {
    if (!runtime.checkoutOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [runtime.checkoutOpen]);

  const isPickup = runtime.fulfillmentType === "counter_pickup" || runtime.fulfillmentType === "takeaway";
  const isDelivery = runtime.fulfillmentType === "delivery";
  const isTable = runtime.fulfillmentType === "table_delivery";
  const showTableOption = !runtime.deliveryEnabled;
  const pricing = runtime.pricing ?? {
    subtotal: runtime.cartTotal,
    discount: 0,
    tax: 0,
    deliveryFee: 0,
    total: runtime.cartTotal,
    meta: {},
  };

  const inputClass = useMemo(
    () =>
      cn(
        "w-full rounded-xl px-4 py-3 text-sm outline-none transition",
        "focus:ring-2 focus:ring-offset-0",
      ),
    [],
  );

  const inputStyle = {
    backgroundColor: theme.inputBg,
    border: `1px solid ${theme.border}`,
    color: theme.text,
    "--tw-ring-color": theme.primary,
  };

  function handleClose() {
    if (runtime.placing) return;
    if (runtime.success) {
      runtime.dismissCheckoutSuccess?.();
      return;
    }
    runtime.setCheckoutOpen(false);
  }

  if (!runtime.checkoutOpen || !mounted || !theme) return null;

  return createPortal(
    <div className="fixed inset-0 z-[120]" dir={dir}>
      <button
        type="button"
        className="absolute inset-0 backdrop-blur-[3px] transition-opacity"
        style={{ backgroundColor: theme.overlay }}
        onClick={handleClose}
        aria-label={t("common.close")}
      />

      <div
        className="absolute inset-x-0 bottom-0 mx-auto flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-[28px] shadow-2xl safrah-checkout-sheet"
        style={{ backgroundColor: theme.bg, color: theme.text }}
      >
        <div className="flex justify-center pt-3 pb-1 shrink-0">
          <div className="h-1 w-10 rounded-full" style={{ backgroundColor: theme.border }} />
        </div>

        <header
          className="flex items-center justify-between gap-3 px-5 py-3 shrink-0"
          style={{ borderBottom: `1px solid ${theme.border}` }}
        >
          <button
            type="button"
            onClick={handleClose}
            disabled={runtime.placing}
            className="flex h-10 w-10 items-center justify-center rounded-full transition active:scale-95 disabled:opacity-50"
            style={{ backgroundColor: theme.surfaceMuted, color: theme.text }}
          >
            <ArrowRight className="h-5 w-5" />
          </button>

          <div className="flex min-w-0 flex-1 flex-col items-center text-center">
            {runtime.menuLogo ? (
              <img src={resolveAssetUrl(runtime.menuLogo)} alt="" className="mb-1 h-7 w-7 rounded-full object-contain" />
            ) : (
              <ShoppingBag className="mb-1 h-5 w-5" style={{ color: theme.primary }} />
            )}
            <h1 className="truncate text-sm font-black" style={{ color: theme.text }}>
              {runtime.success ? t("checkout.successTitle") : runtime.menuName || t("checkout.cartTitle")}
            </h1>
            {!runtime.success ? (
              <p className="text-[11px] font-semibold" style={{ color: theme.textMuted }}>
                {t("checkout.subtitle")}
              </p>
            ) : null}
          </div>

          {!runtime.success ? (
            <button
              type="button"
              onClick={runtime.clearCart}
              disabled={runtime.cartLines.length === 0 || runtime.placing}
              className="flex h-10 w-10 items-center justify-center rounded-full transition active:scale-95 disabled:opacity-40"
              style={{ backgroundColor: theme.surfaceMuted, color: theme.textMuted }}
            >
              <Trash2 className="h-4 w-4" />
            </button>
          ) : (
            <div className="h-10 w-10" />
          )}
        </header>

        {runtime.success ? (
          <CheckoutSuccessView runtime={runtime} theme={theme} t={t} onDone={() => runtime.dismissCheckoutSuccess?.()} />
        ) : (
          <>
            <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-5 space-y-5 pb-36">
              <div
                className="space-y-4 rounded-2xl p-4"
                style={{ backgroundColor: theme.surface, border: `1px solid ${theme.border}` }}
              >
                <div>
                  <label className="mb-2 block text-xs font-bold" style={{ color: theme.textMuted }}>
                    {t("checkout.name")}
                  </label>
                  <input
                    type="text"
                    value={runtime.customerName}
                    onChange={(e) => runtime.setCustomerName(e.target.value)}
                    placeholder={t("checkout.phName")}
                    className={inputClass}
                    style={inputStyle}
                  />
                  {runtime.fieldErrors?.customerName ? (
                    <p className="mt-1 text-xs font-semibold text-red-500">{runtime.fieldErrors.customerName}</p>
                  ) : null}
                </div>

                <div>
                  <label className="mb-2 block text-xs font-bold" style={{ color: theme.textMuted }}>
                    {t("checkout.phone")}
                  </label>
                  <input
                    type="text"
                    value={runtime.phone}
                    onChange={(e) => runtime.setPhone(e.target.value)}
                    placeholder={t("checkout.phPhone")}
                    className={inputClass}
                    style={inputStyle}
                    dir="ltr"
                  />
                  {runtime.fieldErrors?.phone ? (
                    <p className="mt-1 text-xs font-semibold text-red-500">{runtime.fieldErrors.phone}</p>
                  ) : null}
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <FulfillmentChip
                  active={isPickup}
                  label={t("checkout.pickup")}
                  onClick={() => runtime.setFulfillmentType("counter_pickup")}
                  theme={theme}
                />
                {runtime.deliveryEnabled ? (
                  <FulfillmentChip
                    active={isDelivery}
                    label={t("checkout.delivery")}
                    onClick={() => runtime.setFulfillmentType("delivery")}
                    theme={theme}
                  />
                ) : null}
                {showTableOption ? (
                  <FulfillmentChip
                    active={isTable}
                    label={t("checkout.table")}
                    onClick={() => runtime.setFulfillmentType("table_delivery")}
                    theme={theme}
                  />
                ) : null}
              </div>

              {isDelivery ? (
                <div
                  className="space-y-4 rounded-2xl p-4"
                  style={{ backgroundColor: theme.surface, border: `1px solid ${theme.border}` }}
                >
                  {runtime.customerGovernorateOptions.length > 1 ? (
                    <div>
                      <label className="mb-2 block text-xs font-bold" style={{ color: theme.textMuted }}>
                        {t("checkout.governorate")}
                      </label>
                      <select
                        value={runtime.deliveryGovernorateId}
                        onChange={(e) => {
                          runtime.setDeliveryGovernorateId(e.target.value);
                          runtime.setDeliveryNeighborhoodId("");
                        }}
                        className={inputClass}
                        style={inputStyle}
                      >
                        <option value="">{t("checkout.selectGovernorate")}</option>
                        {runtime.customerGovernorateOptions.map((g) => (
                          <option key={g.id} value={g.id}>
                            {governorateLabel(g, locale)}
                          </option>
                        ))}
                      </select>
                      {runtime.fieldErrors?.deliveryGovernorate ? (
                        <p className="mt-1 text-xs text-red-500">{runtime.fieldErrors.deliveryGovernorate}</p>
                      ) : null}
                    </div>
                  ) : null}

                  <div>
                    <label className="mb-2 block text-xs font-bold" style={{ color: theme.textMuted }}>
                      {t("checkout.neighborhood")}
                    </label>
                    <select
                      value={runtime.deliveryNeighborhoodId}
                      onChange={(e) => runtime.setDeliveryNeighborhoodId(e.target.value)}
                      disabled={runtime.customerGovernorateOptions.length > 1 && !runtime.deliveryGovernorateId}
                      className={inputClass}
                      style={inputStyle}
                    >
                      <option value="">{t("checkout.selectNeighborhood")}</option>
                      {runtime.deliveryNeighborhoodOptions.map((n) => (
                        <option key={n.id} value={n.id}>
                          {neighborhoodLabel(n, locale)}
                        </option>
                      ))}
                    </select>
                    {runtime.fieldErrors?.deliveryNeighborhood ? (
                      <p className="mt-1 text-xs text-red-500">{runtime.fieldErrors.deliveryNeighborhood}</p>
                    ) : null}
                  </div>

                  <div>
                    <label className="mb-2 block text-xs font-bold" style={{ color: theme.textMuted }}>
                      {t("checkout.addressDetail")}
                    </label>
                    <textarea
                      value={runtime.addressDetail}
                      onChange={(e) => runtime.setAddressDetail(e.target.value)}
                      placeholder={t("checkout.phAddressDetail")}
                      className={cn(inputClass, "min-h-[80px] resize-none")}
                      style={inputStyle}
                    />
                    {runtime.fieldErrors?.addressDetail ? (
                      <p className="mt-1 text-xs text-red-500">{runtime.fieldErrors.addressDetail}</p>
                    ) : null}
                  </div>

                  {runtime.fieldErrors?.minOrder ? (
                    <p className="text-xs font-semibold text-amber-600">{runtime.fieldErrors.minOrder}</p>
                  ) : null}
                </div>
              ) : null}

              {isTable ? (
                <div
                  className="rounded-2xl p-4"
                  style={{ backgroundColor: theme.surface, border: `1px solid ${theme.border}` }}
                >
                  <label className="mb-2 block text-xs font-bold" style={{ color: theme.textMuted }}>
                    {t("checkout.tableNumber")}
                  </label>
                  <input
                    type="text"
                    value={runtime.address}
                    onChange={(e) => runtime.setAddress(e.target.value)}
                    placeholder={t("checkout.phTable")}
                    className={inputClass}
                    style={inputStyle}
                  />
                  {runtime.fieldErrors?.address ? (
                    <p className="mt-1 text-xs text-red-500">{runtime.fieldErrors.address}</p>
                  ) : null}
                </div>
              ) : null}

              {runtime.cartLines.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-14 text-center">
                  <span className="mb-4 text-5xl">🛒</span>
                  <p className="text-sm font-bold" style={{ color: theme.textMuted }}>
                    {t("checkout.emptyCart")}
                  </p>
                </div>
              ) : (
                <>
                  <div
                    className="rounded-2xl p-4"
                    style={{ backgroundColor: theme.surface, border: `1px solid ${theme.border}` }}
                  >
                    <div className="space-y-4">
                      {runtime.cartLines.map((l) => (
                        <div key={l.id} className="flex gap-3">
                          <div
                            className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl"
                            style={{ backgroundColor: theme.surfaceMuted, border: `1px solid ${theme.border}` }}
                          >
                            {l.item.image ? (
                              <img src={resolveAssetUrl(l.item.image)} alt="" className="h-full w-full object-cover" />
                            ) : (
                              <span className="text-xl">🍽️</span>
                            )}
                          </div>
                          <div className="flex flex-1 flex-col justify-between py-0.5">
                            <h4 className="line-clamp-2 text-sm font-bold" style={{ color: theme.text }}>
                              {l.item.name}
                            </h4>
                            <div className="mt-2 flex items-center justify-between gap-2">
                              <span className="text-xs font-black" style={{ color: theme.primary }}>
                                {runtime.formatMoney(l.unitPrice)}
                              </span>
                              <div
                                className="flex items-center gap-3 rounded-xl px-2 py-1"
                                style={{ backgroundColor: theme.surfaceMuted, border: `1px solid ${theme.border}` }}
                              >
                                <button type="button" onClick={() => runtime.setQty(l.id, l.quantity - 1)} style={{ color: theme.textMuted }}>
                                  −
                                </button>
                                <span className="min-w-[12px] text-center text-xs font-bold" style={{ color: theme.text }}>
                                  {l.quantity}
                                </span>
                                <button type="button" onClick={() => runtime.setQty(l.id, l.quantity + 1)} style={{ color: theme.primary }}>
                                  +
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div
                    className="rounded-2xl p-4"
                    style={{ backgroundColor: theme.surface, border: `1px solid ${theme.border}` }}
                  >
                    <label className="mb-2 block text-xs font-bold" style={{ color: theme.textMuted }}>
                      {t("checkout.note")}
                    </label>
                    <textarea
                      value={runtime.customerNote}
                      onChange={(e) => runtime.setCustomerNote(e.target.value)}
                      placeholder={t("checkout.phNote")}
                      className={cn(inputClass, "min-h-[80px] resize-none")}
                      style={inputStyle}
                    />
                  </div>

                  <div
                    className="space-y-3 rounded-2xl p-4"
                    style={{ backgroundColor: theme.surface, border: `1px solid ${theme.border}` }}
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold" style={{ color: theme.textMuted }}>
                        {t("checkout.subtotal")}
                      </span>
                      <span className="font-bold" style={{ color: theme.text }}>
                        {runtime.formatMoney(pricing.subtotal)}
                      </span>
                    </div>
                    {pricing.deliveryFee > 0 ? (
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold" style={{ color: theme.textMuted }}>
                          {t("checkout.deliveryFee")}
                        </span>
                        <span className="font-bold" style={{ color: theme.text }}>
                          {runtime.formatMoney(pricing.deliveryFee)}
                        </span>
                      </div>
                    ) : null}
                    {pricing.meta?.freeDeliveryApplied ? (
                      <p className="text-xs font-semibold" style={{ color: theme.primary }}>
                        {t("checkout.freeDeliveryApplied")}
                      </p>
                    ) : null}
                    {pricing.tax > 0 ? (
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold" style={{ color: theme.textMuted }}>
                          {t("checkout.tax")}
                        </span>
                        <span className="font-bold" style={{ color: theme.text }}>
                          {runtime.formatMoney(pricing.tax)}
                        </span>
                      </div>
                    ) : null}
                    <div
                      className="flex items-center justify-between border-t pt-3 text-sm"
                      style={{ borderColor: theme.border }}
                    >
                      <span className="font-black" style={{ color: theme.text }}>
                        {t("checkout.total")}
                      </span>
                      <span className="text-base font-black" style={{ color: theme.primary }}>
                        {runtime.formatMoney(pricing.total)}
                      </span>
                    </div>
                  </div>
                </>
              )}
            </div>

            <div
              className="absolute inset-x-0 bottom-0 z-10 px-4 pt-3 safrah-checkout-safe-bottom"
              style={{
                background: `linear-gradient(to top, ${theme.bg} 75%, transparent)`,
                borderTop: `1px solid ${theme.border}`,
              }}
            >
              <button
                type="button"
                onClick={runtime.placeOrder}
                disabled={!runtime.canPlace || runtime.cartLines.length === 0 || runtime.placing}
                className="flex w-full items-center justify-between rounded-2xl px-5 py-4 text-sm font-black transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
                style={{
                  backgroundColor: theme.primary,
                  color: theme.onPrimary,
                  boxShadow: `0 12px 28px ${theme.primaryGlow}`,
                }}
              >
                <span>{runtime.placing ? t("checkout.placing") : t("checkout.placeOrder")}</span>
                <span>{runtime.formatMoney(pricing.total)}</span>
              </button>
              {runtime.error ? (
                <p className="mt-2 text-center text-xs font-semibold text-red-500">{runtime.error}</p>
              ) : null}
            </div>
          </>
        )}
      </div>

      <style jsx global>{`
        @keyframes safrahCheckoutSheetUp {
          from {
            transform: translateY(100%);
            opacity: 0.85;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }
        .safrah-checkout-sheet {
          animation: safrahCheckoutSheetUp 280ms cubic-bezier(0.22, 1, 0.36, 1);
        }
        .safrah-checkout-safe-bottom {
          padding-bottom: max(1rem, env(safe-area-inset-bottom, 0px));
        }
      `}</style>
    </div>,
    document.body,
  );
}
