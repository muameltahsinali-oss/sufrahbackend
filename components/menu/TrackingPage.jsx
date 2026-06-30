"use client";

import { useCallback, useEffect, useState, useRef } from "react";
import Pusher from "pusher-js";
import { menuApi } from "../../features/menu/menu.api";
import QRCode from "qrcode";
import { Check, Phone } from "lucide-react";
import { getMallTrackingProgress } from "../../lib/orders/guestStatus";
import { normalizeOrderStatus } from "../../lib/orders/normalizeOrder";
import MallSubpageHeader from "../mall/shell/MallSubpageHeader";
import { mallBtnPrimary } from "../mall/shell/mallClasses";
import { useI18n } from "../../lib/i18n/useI18n";

const GUEST_ORDER_EVENT = "order.status_updated";
const POLL_INTERVAL_MS = 4_000;

function formatTime(dateString, locale) {
  if (!dateString) return "--:--";
  const date = new Date(dateString);
  return date.toLocaleTimeString(locale === "ar" ? "ar-IQ" : "en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

export default function TrackingPage({ runtime }) {
  const { t, locale } = useI18n();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const canvasRef = useRef(null);

  const trackingId = runtime.lastOrderId;

  const fetchOrder = useCallback(async () => {
    if (!trackingId) return;
    try {
      const res = await menuApi.getPublicTrackingOrder(trackingId);
      if (res?.data) setOrder(res.data);
    } catch (err) {
      console.error(err);
      setError(t("mall.tracking.fetchError"));
    } finally {
      setLoading(false);
    }
  }, [trackingId, t]);

  useEffect(() => {
    if (order?.status) {
      runtime.setLastOrderStatus(normalizeOrderStatus(order.status));
    }
  }, [order?.status, runtime]);

  useEffect(() => {
    fetchOrder();

    if (!trackingId) return undefined;

    let pusher = null;
    let channel = null;
    let pollInterval = null;

    const key = process.env.NEXT_PUBLIC_PUSHER_KEY;
    const cluster = process.env.NEXT_PUBLIC_PUSHER_CLUSTER;

    if (key && cluster) {
      try {
        pusher = new Pusher(key, { cluster });
        channel = pusher.subscribe(`public-orders.${trackingId}`);

        channel.bind(GUEST_ORDER_EVENT, (data) => {
          if (data?.order) {
            setOrder(data.order);
          } else if (data?.status) {
            setOrder((prev) => (prev ? { ...prev, ...data } : prev));
          } else {
            fetchOrder();
          }
        });
      } catch (err) {
        console.error("Failed to connect to Pusher, falling back to polling:", err);
        pollInterval = setInterval(fetchOrder, 4000);
      }
    } else {
      pollInterval = setInterval(fetchOrder, 4000);
    }

    return () => {
      if (channel) {
        channel.unbind_all();
        pusher.unsubscribe(`public-orders.${trackingId}`);
      }
      if (pusher) {
        pusher.disconnect();
      }
      if (pollInterval) {
        clearInterval(pollInterval);
      }
    };
  }, [trackingId, fetchOrder]);

  useEffect(() => {
    if (order?.id && canvasRef.current) {
      const payload = JSON.stringify({
        order_id: order.id,
        tracking_id: trackingId,
      });
      QRCode.toCanvas(canvasRef.current, payload, {
        width: 150,
        margin: 1,
        color: { dark: "#000000", light: "#ffffff" },
      }).catch(console.error);
    }
  }, [order?.id, trackingId]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 pb-20 text-brand mall-pb-nav">
        <p className="animate-pulse font-bold">{t("mall.tracking.loading")}</p>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 p-6 pb-20 text-center font-sans mall-pb-nav">
        <span className="mb-4 text-5xl opacity-50">⚠️</span>
        <h2 className="mb-2 text-lg font-bold text-slate-900">{error || t("mall.tracking.notFound")}</h2>
        <button
          type="button"
          onClick={() => runtime.setMallView("browse")}
          className="mt-4 font-bold text-brand underline"
        >
          {t("mall.tracking.backToMenu")}
        </button>
      </div>
    );
  }

  const { steps: statuses, activeIndex, isCancelled, isTerminal } = getMallTrackingProgress(order);
  const progressDenominator = Math.max(1, statuses.length - 1);
  const orderTime = formatTime(order.created_at, locale);
  const isCounter = order.fulfillment_type === "counter_pickup";

  return (
    <div className="min-h-screen bg-slate-50 pb-32 font-sans mall-pb-nav">
      <MallSubpageHeader title={t("mall.tracking.title")} onBack={() => runtime.setMallView("browse")} />

      <div className="mx-auto max-w-lg space-y-6 px-5 py-6">
        <div className="relative rounded-3xl border border-slate-100 bg-white p-6 shadow-[0_8px_30px_rgb(0,0,0,0.03)]">
          <div className="absolute end-[2.2rem] start-[2.2rem] top-[42px] -z-0 h-[3px] rounded-full bg-slate-100" />
          <div
            className="absolute start-[2.2rem] top-[42px] -z-0 h-[3px] rounded-full bg-brand transition-all duration-700 ease-in-out"
            style={{ width: `${(Math.max(0, activeIndex) / progressDenominator) * 100}%` }}
          />

          <div className="relative z-10 flex justify-between">
            {statuses.map((status, index) => {
              const isCompleted = !isCancelled && index <= activeIndex;
              const isActive = !isCancelled && index === activeIndex;

              return (
                <div key={status.id} className="flex flex-col items-center gap-2">
                  <div
                    className={`z-10 flex h-9 w-9 items-center justify-center rounded-full border-2 text-xs transition-all duration-500 ${
                      isCompleted
                        ? "border-brand bg-brand text-white shadow-[0_0_12px_rgba(0,160,130,0.25)] ring-4 ring-white"
                        : "border-slate-200 bg-white text-slate-400 ring-4 ring-white"
                    }`}
                  >
                    {isCompleted ? (
                      <Check className="h-4 w-4 stroke-[3]" />
                    ) : (
                      <span className="text-[11px] font-extrabold">{index + 1}</span>
                    )}
                  </div>
                  <span
                    className={`w-[74px] text-center text-[10px] font-extrabold transition-colors duration-300 ${
                      isActive ? "font-black text-brand" : isCompleted ? "text-slate-800" : "text-slate-400"
                    }`}
                  >
                    {status.label}
                  </span>
                  <span className="min-h-[14px] text-[9px] font-bold text-slate-400">
                    {isCompleted ? formatTime(order.updated_at || order.created_at, locale) : " "}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {isCounter ? (
          <div className="flex flex-col items-center rounded-3xl border border-slate-100 bg-white p-6 shadow-[0_8px_30px_rgb(0,0,0,0.03)]">
            <h3 className="mb-2 text-sm font-extrabold text-slate-900">{t("mall.tracking.pickupCode")}</h3>
            <p className="mb-5 text-center text-xs text-slate-500">{t("mall.tracking.pickupHint")}</p>
            <div className="mb-5 flex h-[190px] w-[190px] items-center justify-center rounded-[28px] border border-slate-100 bg-slate-50/50 p-5">
              <canvas ref={canvasRef} className="h-[150px] w-[150px] mix-blend-multiply" />
            </div>
            <div className="rounded-2xl border border-[#E8EEF9] bg-[#F4F7FC] px-6 py-3 text-2xl font-black tracking-widest text-[#0A2540]">
              # {order.id.toString().slice(-4)}
            </div>
          </div>
        ) : null}

        <div className="space-y-4 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                {t("mall.tracking.orderNumber")}
              </p>
              <p className="text-sm font-extrabold text-slate-900">#{order.id}</p>
            </div>
            <div className="text-end">
              <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                {t("mall.tracking.orderTime")}
              </p>
              <p className="text-sm font-extrabold text-slate-900">{orderTime}</p>
            </div>
          </div>

          <div className="border-b border-slate-100 pb-4">
            <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              {t("mall.tracking.items")}
            </p>
            <div className="space-y-2">
              {order.items?.map((item, idx) => (
                <div key={idx} className="flex justify-between text-sm font-semibold text-slate-700">
                  <span>
                    {item.quantity}x {item.item_name || item.name}
                  </span>
                  <span>{runtime?.formatMoney?.(item.total_price || item.price * item.quantity)}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <span className="text-sm font-extrabold text-slate-900">{t("mall.cart.total")}</span>
            <span className="text-base font-extrabold text-brand">{runtime?.formatMoney?.(order.total_price)}</span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <h3 className="mb-3 text-sm font-extrabold text-slate-900">{t("mall.tracking.needHelp")}</h3>
          <button
            type="button"
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 py-3 text-xs font-bold text-slate-700 transition hover:bg-slate-100"
          >
            <Phone className="h-4 w-4" />
            {t("mall.tracking.callRestaurant")}
          </button>
        </div>

        {isTerminal || isCancelled ? (
          <button
            type="button"
            onClick={() => {
              runtime.clearLastOrder();
              runtime.setMallView("browse");
            }}
            className={`mt-4 w-full rounded-xl py-4 text-center text-sm shadow-sm ${mallBtnPrimary}`}
          >
            {t("mall.tracking.newOrder")}
          </button>
        ) : null}
      </div>
    </div>
  );
}
