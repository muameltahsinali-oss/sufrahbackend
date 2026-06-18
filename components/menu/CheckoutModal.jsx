"use client";

import { cn } from "../ui/cn";
import { Modal } from "../ui/Modal";
import { useI18n } from "../../lib/i18n/useI18n";
import { resolveAssetUrl } from "../../lib/api/assetUrl";
import { ArrowRight, Trash2 } from "lucide-react";
import React from "react";

export default function CheckoutModal({ runtime }) {
  const { t } = useI18n();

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

  const handleToggleFulfillment = (type) => {
    runtime.setFulfillmentType(type);
  };

  return (
    <Modal
      open={runtime.checkoutOpen}
      onClose={() => {
        if (runtime.placing) return;
        runtime.setCheckoutOpen(false);
      }}
      className="max-w-[min(480px,calc(100%-1rem))] p-0 overflow-hidden bg-[#F9FAFB]"
    >
      <div className="flex flex-col h-[85vh] bg-[#F9FAFB] rounded-t-3xl overflow-hidden relative" dir="rtl">
        <header className="bg-white px-5 py-4 flex items-center justify-between border-b border-slate-100 shrink-0">
          <button
            onClick={() => runtime.setCheckoutOpen(false)}
            className="text-slate-800 hover:bg-slate-50 p-1 rounded-full transition-colors"
          >
            <ArrowRight className="w-5 h-5" />
          </button>
          <h1 className="text-base font-extrabold text-slate-900">{t("checkout.cartTitle")}</h1>
          <button
            onClick={runtime.clearCart}
            disabled={runtime.cartLines.length === 0 || runtime.placing}
            className="text-slate-400 hover:text-red-500 disabled:opacity-50 transition-colors p-1"
          >
            <Trash2 className="w-5 h-5" />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-5 py-6 pb-24 space-y-6">
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 space-y-4">
            <div>
              <label className="text-xs font-bold text-slate-700 mb-2 block">{t("checkout.name")}</label>
              <input
                type="text"
                value={runtime.customerName}
                onChange={(e) => runtime.setCustomerName(e.target.value)}
                placeholder={t("checkout.phName")}
                className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm focus:border-[#00A082] focus:ring-1 focus:ring-[#00A082] outline-none transition-colors"
              />
              {runtime.fieldErrors?.customerName ? (
                <p className="text-red-500 text-xs mt-1 font-semibold">{runtime.fieldErrors.customerName}</p>
              ) : null}
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 mb-2 block">{t("checkout.phone")}</label>
              <input
                type="text"
                value={runtime.phone}
                onChange={(e) => runtime.setPhone(e.target.value)}
                placeholder={t("checkout.phPhone")}
                className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm focus:border-[#00A082] focus:ring-1 focus:ring-[#00A082] outline-none transition-colors"
                dir="ltr"
              />
              {runtime.fieldErrors?.phone ? (
                <p className="text-red-500 text-xs mt-1 font-semibold">{runtime.fieldErrors.phone}</p>
              ) : null}
            </div>
          </div>

          <div className="flex items-center gap-2 bg-white p-1 rounded-xl shadow-sm border border-slate-100 flex-wrap">
            <button
              onClick={() => handleToggleFulfillment("counter_pickup")}
              className={cn(
                "flex-1 min-w-[100px] py-2 text-xs font-bold rounded-lg transition-colors",
                isPickup ? "bg-[#00A082] text-white" : "bg-transparent text-slate-500 hover:bg-slate-50",
              )}
            >
              {t("checkout.pickup")}
            </button>
            {runtime.deliveryEnabled ? (
              <button
                onClick={() => handleToggleFulfillment("delivery")}
                className={cn(
                  "flex-1 min-w-[100px] py-2 text-xs font-bold rounded-lg transition-colors",
                  isDelivery ? "bg-[#00A082] text-white" : "bg-transparent text-slate-500 hover:bg-slate-50",
                )}
              >
                {t("checkout.delivery")}
              </button>
            ) : null}
            {showTableOption ? (
              <button
                onClick={() => handleToggleFulfillment("table_delivery")}
                className={cn(
                  "flex-1 min-w-[100px] py-2 text-xs font-bold rounded-lg transition-colors",
                  isTable ? "bg-[#00A082] text-white" : "bg-transparent text-slate-500 hover:bg-slate-50",
                )}
              >
                {t("checkout.table")}
              </button>
            ) : null}
          </div>

          {isDelivery ? (
            <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 space-y-4">
              {runtime.customerGovernorateOptions.length > 1 ? (
                <div>
                  <label className="text-xs font-bold text-slate-700 mb-2 block">{t("checkout.governorate")}</label>
                  <select
                    value={runtime.deliveryGovernorateId}
                    onChange={(e) => {
                      runtime.setDeliveryGovernorateId(e.target.value);
                      runtime.setDeliveryNeighborhoodId("");
                    }}
                    className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#00A082]"
                  >
                    <option value="">{t("checkout.selectGovernorate")}</option>
                    {runtime.customerGovernorateOptions.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.nameAr}
                      </option>
                    ))}
                  </select>
                  {runtime.fieldErrors?.deliveryGovernorate ? (
                    <p className="text-red-500 text-xs mt-1">{runtime.fieldErrors.deliveryGovernorate}</p>
                  ) : null}
                </div>
              ) : null}

              <div>
                <label className="text-xs font-bold text-slate-700 mb-2 block">{t("checkout.neighborhood")}</label>
                <select
                  value={runtime.deliveryNeighborhoodId}
                  onChange={(e) => runtime.setDeliveryNeighborhoodId(e.target.value)}
                  disabled={runtime.customerGovernorateOptions.length > 1 && !runtime.deliveryGovernorateId}
                  className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#00A082] disabled:opacity-50"
                >
                  <option value="">{t("checkout.selectNeighborhood")}</option>
                  {runtime.deliveryNeighborhoodOptions.map((n) => (
                    <option key={n.id} value={n.id}>
                      {n.nameAr}
                    </option>
                  ))}
                </select>
                {runtime.fieldErrors?.deliveryNeighborhood ? (
                  <p className="text-red-500 text-xs mt-1">{runtime.fieldErrors.deliveryNeighborhood}</p>
                ) : null}
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 mb-2 block">{t("checkout.addressDetail")}</label>
                <textarea
                  value={runtime.addressDetail}
                  onChange={(e) => runtime.setAddressDetail(e.target.value)}
                  placeholder={t("checkout.phAddressDetail")}
                  className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm focus:border-[#00A082] outline-none min-h-[80px]"
                />
                {runtime.fieldErrors?.addressDetail ? (
                  <p className="text-red-500 text-xs mt-1">{runtime.fieldErrors.addressDetail}</p>
                ) : null}
              </div>

              {runtime.fieldErrors?.minOrder ? (
                <p className="text-amber-700 text-xs font-semibold">{runtime.fieldErrors.minOrder}</p>
              ) : null}
            </div>
          ) : null}

          {isTable ? (
            <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
              <label className="text-xs font-bold text-slate-700 mb-2 block">{t("checkout.tableNumber")}</label>
              <input
                type="text"
                value={runtime.address}
                onChange={(e) => runtime.setAddress(e.target.value)}
                placeholder={t("checkout.phTable")}
                className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm focus:border-[#00A082] outline-none"
              />
              {runtime.fieldErrors?.address ? (
                <p className="text-red-500 text-xs mt-1">{runtime.fieldErrors.address}</p>
              ) : null}
            </div>
          ) : null}

          {runtime.cartLines.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <span className="text-4xl mb-4">🛒</span>
              <p className="text-sm font-bold text-slate-500">{t("checkout.emptyCart")}</p>
            </div>
          ) : (
            <>
              <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
                <div className="space-y-5">
                  {runtime.cartLines.map((l) => (
                    <div key={l.id} className="flex gap-3">
                      <div className="w-16 h-16 rounded-xl bg-slate-50 border border-slate-100 overflow-hidden shrink-0 flex items-center justify-center">
                        {l.item.image ? (
                          <img src={resolveAssetUrl(l.item.image)} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <span className="text-xl">🍔</span>
                        )}
                      </div>
                      <div className="flex-1 flex flex-col justify-between py-0.5">
                        <h4 className="text-sm font-bold text-slate-900 line-clamp-1">{l.item.name}</h4>
                        <div className="flex items-center justify-between mt-2">
                          <span className="text-xs font-extrabold text-slate-900">{runtime.formatMoney(l.unitPrice)}</span>
                          <div className="flex items-center gap-3 bg-slate-50 border border-slate-100 rounded-lg px-2 py-1">
                            <button type="button" onClick={() => runtime.setQty(l.id, l.quantity - 1)} className="text-slate-500">
                              −
                            </button>
                            <span className="text-xs font-bold min-w-[12px] text-center">{l.quantity}</span>
                            <button type="button" onClick={() => runtime.setQty(l.id, l.quantity + 1)} className="text-slate-500">
                              +
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
                <label className="text-xs font-bold text-slate-700 mb-2 block">{t("checkout.note")}</label>
                <textarea
                  value={runtime.customerNote}
                  onChange={(e) => runtime.setCustomerNote(e.target.value)}
                  placeholder={t("checkout.phNote")}
                  className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-xs outline-none min-h-[80px]"
                />
              </div>

              <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 space-y-3">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-500 font-semibold">{t("checkout.subtotal")}</span>
                  <span className="text-slate-900 font-bold">{runtime.formatMoney(pricing.subtotal)}</span>
                </div>
                {pricing.deliveryFee > 0 ? (
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-500 font-semibold">{t("checkout.deliveryFee")}</span>
                    <span className="text-slate-900 font-bold">{runtime.formatMoney(pricing.deliveryFee)}</span>
                  </div>
                ) : null}
                {pricing.meta?.freeDeliveryApplied ? (
                  <p className="text-xs text-emerald-600 font-semibold">{t("checkout.freeDeliveryApplied")}</p>
                ) : null}
                {pricing.tax > 0 ? (
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-500 font-semibold">{t("checkout.tax")}</span>
                    <span className="text-slate-900 font-bold">{runtime.formatMoney(pricing.tax)}</span>
                  </div>
                ) : null}
                <div className="flex justify-between items-center text-sm pt-3 border-t border-slate-100">
                  <span className="text-slate-900 font-extrabold">{t("checkout.total")}</span>
                  <span className="text-[#00A082] font-extrabold text-base">{runtime.formatMoney(pricing.total)}</span>
                </div>
              </div>
            </>
          )}
        </div>

        <div className="absolute bottom-0 left-0 right-0 p-4 bg-white border-t border-slate-100 shadow-[0_-8px_20px_rgba(0,0,0,0.03)] z-10 pb-safe">
          <button
            onClick={runtime.placeOrder}
            disabled={!runtime.canPlace || runtime.cartLines.length === 0}
            className="w-full bg-[#00A082] hover:bg-[#008c72] disabled:opacity-50 disabled:cursor-not-allowed text-white font-extrabold py-4 px-6 rounded-2xl flex items-center justify-between transition-colors shadow-sm"
          >
            <span>{runtime.placing ? t("checkout.placing") : t("checkout.placeOrder")}</span>
            <span>{runtime.formatMoney(pricing.total)}</span>
          </button>
          {runtime.error ? <p className="text-red-500 text-xs text-center mt-2 font-semibold">{runtime.error}</p> : null}
        </div>

        <style jsx global>{`
          .pb-safe {
            padding-bottom: env(safe-area-inset-bottom, 16px);
          }
        `}</style>
      </div>
    </Modal>
  );
}
