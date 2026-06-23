"use client";

import { resolveAssetUrl } from "../../lib/api/assetUrl";
import { Trash2, Clock } from "lucide-react";
import MallSubpageHeader from "../mall/shell/MallSubpageHeader";
import { mallBtnPrimary } from "../mall/shell/mallClasses";
import { useI18n } from "../../lib/i18n/useI18n";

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

      <div className="mx-auto max-w-lg space-y-6 px-5 py-6">
        {runtime.cartLines.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <span className="mb-4 text-5xl opacity-50">🛒</span>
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
            <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
              <div className="mb-5 flex items-center gap-3 border-b border-slate-100 pb-5">
                <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full bg-slate-100">
                  {runtime.menu?.settings?.logo ? (
                    <img
                      src={resolveAssetUrl(runtime.menu.settings.logo)}
                      className="h-full w-full object-cover"
                      alt=""
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-lg">🍔</div>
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

              <div className="space-y-5">
                {runtime.cartLines.map((line) => (
                  <div key={line.key} className="flex gap-4">
                    <div className="flex h-[90px] w-8 shrink-0 flex-col items-center justify-between rounded-full border border-slate-100 bg-slate-50 p-1">
                      <button
                        type="button"
                        onClick={() => runtime.setQty(line.id, line.quantity + 1)}
                        className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-slate-700 shadow-sm transition hover:text-brand"
                      >
                        <span className="text-sm font-bold leading-none">+</span>
                      </button>
                      <span className="text-xs font-bold text-slate-900">{line.quantity}</span>
                      <button
                        type="button"
                        onClick={() => runtime.setQty(line.id, line.quantity - 1)}
                        className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-slate-700 shadow-sm transition hover:text-red-500"
                      >
                        <span className="text-sm font-bold leading-none">-</span>
                      </button>
                    </div>

                    <div className="flex flex-1 flex-col justify-center">
                      <div className="mb-1 flex items-start justify-between">
                        <h4 className="line-clamp-2 text-sm font-bold leading-tight text-slate-900">
                          {line.item.name}
                        </h4>
                        <span className="ms-3 whitespace-nowrap text-sm font-extrabold text-slate-900">
                          {runtime?.formatMoney?.(line.lineTotal)}
                        </span>
                      </div>

                      {line.optionSelections?.length > 0 ? (
                        <p className="mt-1 text-[11px] font-semibold leading-relaxed text-slate-500">
                          {line.optionSelections.map((o) => o.name).join("، ")}
                        </p>
                      ) : null}
                      {line.preferenceSelections?.length > 0 ? (
                        <p className="mt-1 text-[11px] font-semibold leading-relaxed text-slate-500">
                          {line.preferenceSelections
                            .map((p) => {
                              const v = Array.isArray(p.values) ? p.values.join("، ") : p.text;
                              return v ? `${p.groupName}: ${v}` : "";
                            })
                            .filter(Boolean)
                            .join(" | ")}
                        </p>
                      ) : null}
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-5 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  className="flex items-center gap-1 text-xs font-bold text-brand transition hover:brightness-95"
                >
                  <span className="text-lg leading-none">+</span>
                  <span>{t("mall.cart.addNote")}</span>
                </button>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
              <h3 className="mb-4 text-sm font-extrabold text-slate-900">{t("mall.cart.summary")}</h3>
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
