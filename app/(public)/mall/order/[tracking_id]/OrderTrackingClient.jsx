"use client";

import { useEffect, useState, useRef } from "react";
import Pusher from "pusher-js";
import { menuApi } from "../../../../../features/menu/menu.api";
import QRCode from "qrcode";

// A small utility for formatting the currency, could reuse formatMenuCurrency but keeping it simple here
function formatPrice(value) {
  return Number(value).toLocaleString("ar-IQ", { style: "currency", currency: "IQD" });
}

export default function OrderTrackingClient({ trackingId, initialOrder }) {
  const [order, setOrder] = useState(initialOrder);
  const [loading, setLoading] = useState(!initialOrder);
  const [error, setError] = useState("");
  const canvasRef = useRef(null);

  // Status mapping
  const statuses = [
    { id: "submitted", label: "تم الإرسال" },
    { id: "payment_pending", label: "بانتظار الدفع" },
    { id: "paid", label: "تم الدفع" },
    { id: "preparing", label: "قيد التحضير" },
    { id: "ready", label: "جاهز للاستلام" },
    { id: "completed", label: "مكتمل" },
  ];

  const fetchOrder = async () => {
    try {
      const res = await menuApi.getPublicTrackingOrder(trackingId);
      if (res?.data) setOrder(res.data);
    } catch (err) {
      console.error(err);
      setError("تعذر جلب تفاصيل الطلب.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!initialOrder) fetchOrder();

    const key = process.env.NEXT_PUBLIC_PUSHER_KEY;
    const cluster = process.env.NEXT_PUBLIC_PUSHER_CLUSTER;
    if (!key || !cluster) return;

    const pusher = new Pusher(key, { cluster });
    const channel = pusher.subscribe(`public-orders.${trackingId}`);
    
    // We bind to the event name as formatted by Laravel
    channel.bind("App\\Events\\OrderStatusUpdated", (data) => {
      // Data contains the updated order
      if (data?.order) {
        setOrder(data.order);
      } else {
        // Fallback to fetch if payload is just an ID
        fetchOrder();
      }
    });

    return () => {
      channel.unbind_all();
      pusher.unsubscribe(`public-orders.${trackingId}`);
      pusher.disconnect();
    };
  }, [trackingId, initialOrder]);

  // Generate QR Code
  useEffect(() => {
    if (order?.id && canvasRef.current) {
      const payload = JSON.stringify({
        order_id: order.id,
        tracking_id: trackingId,
      });
      QRCode.toCanvas(canvasRef.current, payload, {
        width: 200,
        margin: 1,
        color: { dark: "#000000", light: "#ffffff" },
      }).catch(console.error);
    }
  }, [order?.id, trackingId]);

  if (loading) {
    return <div className="text-center p-8 text-zinc-500">جاري التحميل...</div>;
  }

  if (error || !order) {
    return (
      <div className="text-center p-8 text-red-500">
        {error || "لم يتم العثور على الطلب."}
      </div>
    );
  }

  const currentStatusIndex = statuses.findIndex((s) => s.id === order.status);
  const isCancelled = order.status === "cancelled";

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-zinc-200 p-6">
      <div className="text-center mb-8">
        <div className="text-sm text-zinc-500 mb-1">طلب رقم</div>
        <div className="text-2xl font-bold text-zinc-900">#{order.id}</div>
        {order.fulfillment_type === "counter_pickup" && (
          <div className="mt-2 text-sm font-semibold text-amber-700 bg-amber-50 inline-block px-3 py-1 rounded-full">
            استلام من الكاونتر
          </div>
        )}
      </div>

      <div className="flex justify-center mb-8">
        <div className="p-2 border-2 border-zinc-100 rounded-xl inline-block bg-white shadow-sm">
          <canvas ref={canvasRef} className="block w-48 h-48 mx-auto" />
          <div className="text-center mt-2 text-xs font-semibold text-zinc-500 uppercase tracking-wider">
            أبرز الرمز للكاشير
          </div>
        </div>
      </div>

      {!isCancelled ? (
        <div className="mb-8 relative">
          <div className="absolute right-3.5 top-2 bottom-2 w-0.5 bg-zinc-100 -z-10" />
          <div className="space-y-6">
            {statuses.map((s, idx) => {
              const isPast = currentStatusIndex >= idx;
              const isCurrent = currentStatusIndex === idx;
              return (
                <div key={s.id} className={`flex items-center gap-4 ${isPast ? 'opacity-100' : 'opacity-40'}`}>
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-colors ${isCurrent ? 'bg-zinc-900 text-white' : isPast ? 'bg-green-500 text-white' : 'bg-zinc-200 text-zinc-400'}`}>
                    {isPast && !isCurrent ? (
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    ) : (
                      <div className="w-2.5 h-2.5 rounded-full bg-current" />
                    )}
                  </div>
                  <div className={`font-semibold ${isCurrent ? 'text-zinc-900' : 'text-zinc-600'}`}>
                    {s.label}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="mb-8 p-4 bg-red-50 text-red-700 rounded-xl text-center font-bold">
          تم إلغاء الطلب
        </div>
      )}

      <div className="border-t border-zinc-100 pt-6">
        <h3 className="font-semibold text-zinc-900 mb-4">تفاصيل الطلب</h3>
        <div className="space-y-3">
          {order.items?.map((item) => (
            <div key={item.id} className="flex justify-between text-sm">
              <div className="text-zinc-700">
                <span className="font-semibold">{item.quantity}x</span> {item.name}
              </div>
              <div className="text-zinc-900 font-semibold">{formatPrice(item.total)}</div>
            </div>
          ))}
        </div>
        <div className="mt-4 pt-4 border-t border-zinc-100 flex justify-between font-bold text-lg">
          <div>الإجمالي</div>
          <div>{formatPrice(order.total)}</div>
        </div>
      </div>
    </div>
  );
}
