"use client";

import { resolveAssetUrl } from "../../lib/api/assetUrl";
import { Trash2, Clock, ShoppingBag, Minus, Plus } from "lucide-react";
import MallSubpageHeader from "../mall/shell/MallSubpageHeader";
import { mallBtnPrimary } from "../mall/shell/mallClasses";
import { useI18n } from "../../lib/i18n/useI18n";
import { initials } from "../../templates/_shared/utils/initials";

export default function CartPage({ runtime }) {
  const { t } = useI18n();
  const pricing = runtime.pricing ?? { total: runtime.cartTotal };
  const finalTotal = pricing.total;

  return (
    <div className="min-h-screen bg-slate-50 pb-32 font-sans mall-pb-nav">
      <MallSubpageHeader
        title={t("mall.cart.title")}
        onBack={() => runtime.setMallView("browse")}
        rightAction={
          <button
            type="button"
            onClick={runtime.clearCart}
            disabled={runtime.cartLines.length === 0 || runtime.placing}
            className="rounded-full p-2 text-slate-400 transition hover:text-red-500 disabled:opacity-50"
            aria-label={t("mall.cart.clear")}
          >
            <Trash2 className="h-5 w-5" />
          </button>
        }
        centerTitle={false}
      />

      <div className="mx-auto max-w-lg space-y-4 px-4 py-5">
        {runtime.cartLines.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 text-slate-400">
              <ShoppingBag className="h-8 w-8" />
            </div>
            <p className="text-sm font-bold text-slate-500">{t("mall.cart.empty")}</p>
            <button
              type="button"
              onClick={() => runtime.setMallView("browse")}
              className="mt-6 text-sm font-bold text-brand underline"
            >
              {t("mall.cart.browseMenu")}
            </button>
          </div>
        ) : (
          <>
            <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
              <div className="mb-4 flex items-center gap-3 border-b border-slate-100 pb-4">
                <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full bg-slate-100">
                  {runtime.menu?.settings?.logo ? (
                    <img
                      src={resolveAssetUrl(runtime.menu.settings.logo)}
                      className="h-full w-full object-cover"
                      alt=""
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-xs font-bold text-brand">
                      {initials(runtime.menu?.name || "")}
                    </div>
                  )}
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900">
                    {runtime.menu?.name || t("mall.cart.restaurantFallback")}
                  </h3>
                  <div className="mt-1 flex items-center gap-1 text-[10px] font-semibold text-slate-500">
                    <Clock className="h-3 w-3" />
                    <span>{t("mall.cart.prepTime")}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                {runtime.cartLines.map((line) => {
                  const thumb = resolveAssetUrl(line.item?.image);
                  return (
                    <div key={line.key} className="flex items-center gap-3">
                      <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-slate-100 ring-1 ring-slate-100">
                        {thumb ? (
                          <img src={thumb} alt="" className="h-full w-full object-cover" />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center bg-brand/5 text-[10px] font-bold text-brand">
                            {initials(line.item?.name || "")}
                          </div>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="line-clamp-2 text-sm font-bold leading-tight text-slate-900">
                            {line.item.name}
                          </h4>
                          <span className="shrink-0 whitespace-nowrap text-sm font-extrabold text-slate-900">
                            {runtime?.formatMoney?.(line.lineTotal)}
                          </span>
                        </div>

                        {line.optionSelections?.length > 0 ? (
                          <p className="mt-0.5 text-[10px] font-semibold leading-relaxed text-slate-500">
                            {line.optionSelections.map((o) => o.name).join("، ")}
                          </p>
                        ) : null}
                        {line.preferenceSelections?.length > 0 ? (
                          <p className="mt-0.5 text-[10px] font-semibold leading-relaxed text-slate-500">
                            {line.preferenceSelections
                              .map((p) => {
                                const v = Array.isArray(p.values) ? p.values.join("، ") : p.text;
                                return v ? `${p.groupName}: ${v}` : "";
                              })
                              .filter(Boolean)
                              .join(" | ")}
                          </p>
                        ) : null}

                        <div className="mt-2 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-1.5 py-1">
                          <button
                            type="button"
                            onClick={() => runtime.setQty(line.id, line.quantity - 1)}
                            className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-slate-700 shadow-sm transition hover:text-red-500"
                            aria-label="-"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="min-w-[1rem] text-center text-xs font-bold text-slate-900">
                            {line.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => runtime.setQty(line.id, line.quantity + 1)}
                            className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-slate-700 shadow-sm transition hover:text-brand"
                            aria-label="+"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
              <label className="mb-2 block text-sm font-extrabold text-slate-900" htmlFor="mall-cart-note">
                {t("mall.cart.addNote")}
              </label>
              <textarea
                id="mall-cart-note"
                rows={2}
                value={runtime.customerNote || ""}
                onChange={(e) => runtime.setCustomerNote?.(e.target.value)}
                placeholder={t("mall.cart.addNote")}
                className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800 outline-none transition focus:border-brand/40 focus:ring-2 focus:ring-brand/10"
              />
            </div>

            <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
              <h3 className="mb-3 text-sm font-extrabold text-slate-900">{t("mall.cart.summary")}</h3>
              <div className="flex items-center justify-between">
                <span className="text-sm font-extrabold text-slate-900">{t("mall.cart.total")}</span>
                <span className="text-base font-extrabold text-brand">{runtime?.formatMoney?.(finalTotal)}</span>
              </div>
            </div>
          </>
        )}
      </div>

      {runtime.cartLines.length > 0 ? (
        <div className="fixed bottom-[4.75rem] left-0 right-0 z-40 border-t border-slate-100 bg-white p-4 shadow-[0_-8px_20px_rgba(0,0,0,0.03)] mall-pb-safe">
          <div className="mx-auto max-w-lg">
            {runtime.error ? (
              <p className="mb-2 text-center text-xs font-bold text-red-500">{runtime.error}</p>
            ) : null}
            <button
              type="button"
              onClick={() => runtime.setCheckoutOpen(true)}
              className={`flex w-full items-center justify-between rounded-2xl px-6 py-4 shadow-sm ${mallBtnPrimary}`}
            >
              <span>{t("mall.cart.confirm")}</span>
              <span>{runtime?.formatMoney?.(finalTotal)}</span>
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
