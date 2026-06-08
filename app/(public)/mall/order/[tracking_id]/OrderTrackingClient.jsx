"use client";

import { useEffect, useState, useRef } from "react";
import Pusher from "pusher-js";
import { menuApi } from "../../../../../features/menu/menu.api";
import QRCode from "qrcode";
import { resolveAssetUrl } from "../../../../../lib/api/assetUrl";
import { Check, ArrowRight, Phone, Clock } from "lucide-react";
import { useRouter } from "next/navigation";

function formatTime(dateString) {
  if (!dateString) return "--:--";
  const date = new Date(dateString);
  return date.toLocaleTimeString("ar-IQ", { hour: "numeric", minute: "2-digit", hour12: true });
}

export default function OrderTrackingClient({ trackingId, initialOrder }) {
  const [order, setOrder] = useState(initialOrder);
  const [loading, setLoading] = useState(!initialOrder);
  const [error, setError] = useState("");
  const canvasRef = useRef(null);
  const router = useRouter();

  // Status mapping matching the screenshot's flow
  const statuses = [
    { id: "submitted", label: "تم استلام الطلب", timestampKey: "created_at" },
    { id: "preparing", label: "جاري التحضير", timestampKey: "updated_at" },
    { id: "ready", label: "جاهز للاستلام", timestampKey: "updated_at" },
    { id: "completed", label: "تم الاستلام", timestampKey: "updated_at" },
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
    
    channel.bind("App\\Events\\OrderStatusUpdated", (data) => {
      if (data?.order) {
        setOrder(data.order);
      } else {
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
        width: 150,
        margin: 1,
        color: { dark: "#000000", light: "#ffffff" },
      }).catch(console.error);
    }
  }, [order?.id, trackingId]);

  if (loading) {
    return <div className="min-h-screen bg-[#F9FAFB] flex items-center justify-center text-[#00A082] font-bold animate-pulse">جاري التحميل...</div>;
  }

  if (error || !order) {
    return (
      <div className="min-h-screen bg-[#F9FAFB] flex flex-col items-center justify-center p-6 text-center">
        <span className="text-4xl mb-4">⚠️</span>
        <h2 className="text-lg font-bold text-slate-900 mb-2">{error || "لم يتم العثور على الطلب."}</h2>
        <button onClick={() => router.push("/")} className="mt-4 bg-[#00A082] text-white px-6 py-2 rounded-xl font-bold">
            العودة للرئيسية
        </button>
      </div>
    );
  }

  // Find the current status to determine progress
  let currentStatusIndex = 0;
  if (order.status === "submitted" || order.status === "payment_pending" || order.status === "paid") currentStatusIndex = 0;
  else if (order.status === "preparing") currentStatusIndex = 1;
  else if (order.status === "ready") currentStatusIndex = 2;
  else if (order.status === "completed") currentStatusIndex = 3;

  const isCancelled = order.status === "cancelled";

  return (
    <div className="min-h-screen bg-white font-sans pb-32" dir="rtl">
      {/* Header */}
      <header className="px-5 py-4 flex items-center justify-between border-b border-slate-50 sticky top-0 bg-white z-10">
          <button onClick={() => router.back()} className="text-slate-800 p-1 hover:bg-slate-50 rounded-full transition-colors">
             <ArrowRight className="w-5 h-5" />
          </button>
          <h1 className="text-base font-extrabold text-slate-900">تفاصيل الطلب</h1>
          <div className="w-7"></div>
      </header>

      <main className="max-w-md mx-auto px-6 mt-8">
          
          {/* Success Header */}
          <div className="flex flex-col items-center text-center mb-10">
              <div className="w-16 h-16 bg-[#00A082] rounded-full flex items-center justify-center text-white shadow-[0_4px_15px_rgba(0,160,130,0.3)] mb-4">
                  <Check className="w-8 h-8" strokeWidth={3} />
              </div>
              <h2 className="text-xl font-extrabold text-slate-900 mb-1">تم استلام طلبك بنجاح</h2>
              <p className="text-sm text-slate-500 font-semibold">رقم الطلب #{order.id}</p>
          </div>

          {!isCancelled ? (
              <div className="relative pl-4 pr-16 mb-12">
                  {/* Vertical Line */}
                  <div className="absolute right-[19px] top-4 bottom-6 w-0.5 bg-slate-100 z-0"></div>
                  
                  <div className="space-y-8 relative z-10">
                      {statuses.map((s, idx) => {
                          const isPast = currentStatusIndex >= idx;
                          const isCurrent = currentStatusIndex === idx;
                          const timeText = isPast ? formatTime(order[s.timestampKey] || order.created_at) : "--:--";

                          return (
                              <div key={s.id} className="flex items-center">
                                  {/* Status Circle */}
                                  <div className="absolute right-0 w-10 flex justify-center">
                                      <div className={`w-6 h-6 rounded-full flex items-center justify-center border-2 bg-white transition-colors ${
                                          isPast 
                                            ? 'border-[#00A082] text-[#00A082]' 
                                            : 'border-slate-200 text-transparent'
                                      }`}>
                                          {isPast && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                                      </div>
                                  </div>

                                  {/* Text & Time */}
                                  <div className="flex-1 flex justify-between items-center mr-8">
                                      <span className={`text-sm font-bold ${isPast ? 'text-slate-900' : 'text-slate-400'}`}>
                                          {s.label}
                                      </span>
                                      <span className="text-xs font-semibold text-slate-400" dir="ltr">
                                          {timeText}
                                      </span>
                                  </div>
                              </div>
                          );
                      })}
                  </div>
              </div>
          ) : (
              <div className="mb-10 p-4 bg-red-50 border border-red-100 text-red-700 rounded-2xl text-center font-bold">
                  تم إلغاء الطلب
              </div>
          )}

          {/* QR Code for Counter Pickup */}
          {order.fulfillment_type === "counter_pickup" && !isCancelled && currentStatusIndex < 3 && (
              <div className="flex flex-col items-center mb-10 bg-slate-50 p-5 rounded-3xl border border-slate-100">
                  <div className="p-3 bg-white rounded-2xl shadow-sm border border-slate-50">
                      <canvas ref={canvasRef} className="block w-32 h-32" />
                  </div>
                  <p className="text-xs font-bold text-slate-500 mt-4 text-center">
                      أبرز هذا الرمز للكاشير عند الاستلام
                  </p>
              </div>
          )}

          {/* Restaurant Card */}
          <div className="bg-white rounded-3xl p-5 border border-slate-100 shadow-[0_2px_10px_rgba(0,0,0,0.02)] mb-8">
              <div className="flex items-center justify-between mb-5">
                  <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full border border-slate-100 overflow-hidden bg-slate-50">
                          {order.menu?.logo ? (
                              <img src={resolveAssetUrl(order.menu.logo)} alt="" className="w-full h-full object-cover" />
                          ) : (
                              <div className="w-full h-full flex items-center justify-center font-bold text-slate-400 text-lg">M</div>
                          )}
                      </div>
                      <div>
                          <h3 className="font-extrabold text-slate-900">{order.menu?.name || "المطعم"}</h3>
                          <p className="text-xs font-semibold text-slate-500 mt-0.5" dir="ltr">
                              {order.menu?.phone || "0771 234 5678"}
                          </p>
                      </div>
                  </div>
                  {order.menu?.phone && (
                      <a 
                        href={`tel:${order.menu.phone}`}
                        className="text-[#00A082] bg-[#00A082]/10 p-2.5 rounded-full hover:bg-[#00A082]/20 transition-colors"
                      >
                          <Phone className="w-5 h-5" />
                      </a>
                  )}
              </div>

              {/* Prep time info */}
              <div className="flex items-center gap-2 bg-slate-50 p-3 rounded-2xl border border-slate-100/50">
                  <Clock className="w-4 h-4 text-[#00A082]" />
                  <span className="text-xs font-bold text-slate-700">وقت التحضير</span>
                  <span className="text-xs font-extrabold text-slate-900 mr-auto">20 - 25 دقيقة</span>
              </div>
          </div>

      </main>

      {/* Bottom Fixed Button */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-white/90 backdrop-blur-md border-t border-slate-50 shadow-[0_-10px_20px_rgba(0,0,0,0.03)] z-20 pb-safe">
          <div className="max-w-md mx-auto">
              <button
                  onClick={() => router.push(order.mall_slug ? `/mall/${order.mall_slug}` : "/")}
                  className="w-full bg-slate-900 hover:bg-slate-800 text-white font-extrabold py-4 px-6 rounded-2xl transition-colors shadow-sm"
              >
                  العودة إلى المطاعم
              </button>
          </div>
      </div>

    </div>
  );
}
