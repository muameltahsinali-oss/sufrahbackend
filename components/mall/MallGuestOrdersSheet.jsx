"use client";

import { useState } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import { menuApi } from "../../features/menu/menu.api";
import { useI18n } from "../../lib/i18n/useI18n";

import { buildMallOrderTrackingHref } from "../../lib/mall/mallLastOrder";

export default function MallGuestOrdersSheet({ mallSlug, menus = [], open, onClose }) {
  const { t, dir } = useI18n();
  const [phone, setPhone] = useState("+964");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [orders, setOrders] = useState([]);

  if (!open) return null;

  async function handleLookup(e) {
    e.preventDefault();
    setError("");
    setOrders([]);
    setLoading(true);
    try {
      const res = await menuApi.getMallGuestOrders(mallSlug, phone.trim());
      const list = Array.isArray(res?.data) ? res.data : [];
      setOrders(list);
      if (list.length === 0) setError(t("mall.public.guestOrdersNotFound"));
    } catch (err) {
      setError(err?.message || t("mall.public.guestOrdersError"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-[80] flex items-end justify-center bg-black/50 p-4 backdrop-blur-sm sm:items-center"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="mb-safe-overlay w-full max-w-md max-h-[min(88vh,640px)] overflow-y-auto rounded-t-3xl rounded-b-2xl bg-white p-5 shadow-2xl sm:rounded-2xl sm:mb-0"
        dir={dir}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between gap-3">
          <h3 className="text-base font-extrabold text-slate-900">{t("mall.public.guestOrdersTitle")}</h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-slate-500 hover:bg-slate-100"
            aria-label={t("menu.nav.close")}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleLookup} className="space-y-3">
          <label className="block text-xs font-semibold text-slate-600">
            {t("mall.public.guestOrdersTitle")}
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder={t("mall.public.guestOrdersPhonePlaceholder")}
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-3 text-start text-sm tracking-wide"
              dir="ltr"
              inputMode="tel"
              autoComplete="tel"
            />
          </label>
          <button
            type="submit"
            disabled={loading || phone.trim().length < 8}
            className="w-full rounded-xl bg-brand py-3.5 text-sm font-bold text-white disabled:opacity-50"
          >
            {loading ? t("mall.public.guestOrdersSearching") : t("mall.public.guestOrdersSubmit")}
          </button>
        </form>

        {error ? <p className="mt-3 text-sm text-rose-600">{error}</p> : null}

        {orders.length > 0 ? (
          <div className="mt-4 max-h-[40vh] space-y-2 overflow-y-auto">
            {orders.map((order) => {
              const menuSlug = menus.find((m) => String(m.id) === String(order.menu_id))?.slug;
              const href =
                menuSlug && order.tracking_id
                  ? buildMallOrderTrackingHref({
                      trackingId: order.tracking_id,
                      menuSlug,
                      mallSlug,
                    })
                  : order.tracking_id
                    ? `/mall/order/${encodeURIComponent(order.tracking_id)}`
                    : null;

              if (!href) return null;

              return (
              <Link
                key={order.id || order.tracking_id}
                href={href}
                onClick={onClose}
                className="block rounded-xl border border-slate-100 bg-slate-50 p-3 transition-colors hover:bg-slate-100"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-slate-900">
                    {order.restaurant_name || t("mall.public.guestOrdersRestaurantFallback")}
                  </span>
                  <span className="text-xs text-slate-500">{order.status}</span>
                </div>
                <p className="mt-1 font-mono text-xs text-slate-500" dir="ltr">
                  {order.tracking_id}
                </p>
              </Link>
              );
            })}
          </div>
        ) : null}
      </div>
      <style jsx global>{`
        .mb-safe-overlay {
          margin-bottom: max(1rem, env(safe-area-inset-bottom, 1rem));
        }
        @media (min-width: 640px) {
          .mb-safe-overlay { margin-bottom: 0; }
        }
      `}</style>
    </div>
  );
}
