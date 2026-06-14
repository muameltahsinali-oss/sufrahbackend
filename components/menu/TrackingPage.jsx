"use client";

import { useCallback, useEffect, useState, useRef } from "react";
import Pusher from "pusher-js";
import { menuApi } from "../../features/menu/menu.api";
import QRCode from "qrcode";
import { resolveAssetUrl } from "../../lib/api/assetUrl";
import { Check, ArrowRight, Phone, Clock } from "lucide-react";

function formatTime(dateString) {
  if (!dateString) return "--:--";
  const date = new Date(dateString);
  return date.toLocaleTimeString("ar-IQ", { hour: "numeric", minute: "2-digit", hour12: true });
}

export default function TrackingPage({ runtime }) {
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const canvasRef = useRef(null);

  const trackingId = runtime.lastOrderId;

  // Status mapping matching the screenshot's flow
  const statuses = [
    { id: "submitted", label: "تم استلام الطلب", timestampKey: "created_at" },
    { id: "preparing", label: "جاري التحضير", timestampKey: "updated_at" },
    { id: "ready", label: "جاهز للاستلام", timestampKey: "updated_at" },
    { id: "completed", label: "تم الاستلام", timestampKey: "updated_at" },
  ];

  const fetchOrder = useCallback(async () => {
    if (!trackingId) return;
    try {
      const res = await menuApi.getPublicTrackingOrder(trackingId);
      if (res?.data) setOrder(res.data);
    } catch (err) {
      console.error(err);
      setError("تعذر جلب تفاصيل الطلب.");
    } finally {
      setLoading(false);
    }
  }, [trackingId]);

  useEffect(() => {
    fetchOrder();

    if (!trackingId) return;

    let pusher = null;
    let channel = null;
    let pollInterval = null;

    const key = process.env.NEXT_PUBLIC_PUSHER_KEY;
    const cluster = process.env.NEXT_PUBLIC_PUSHER_CLUSTER;

    if (key && cluster) {
      try {
        pusher = new Pusher(key, { cluster });
        channel = pusher.subscribe(`public-orders.${trackingId}`);
        
        channel.bind("App\\Events\\OrderStatusUpdated", (data) => {
          if (data?.order) {
            setOrder(data.order);
          } else {
            fetchOrder();
          }
        });
      } catch (err) {
        console.error("Failed to connect to Pusher, falling back to polling:", err);
        pollInterval = setInterval(fetchOrder, 4000);
      }
    } else {
      // Fallback to polling if Pusher keys are missing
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

  // Sync order status back to useOrderRuntime and localStorage
  useEffect(() => {
    if (order?.status) {
      runtime.setLastOrderStatus(order.status);
    }
  }, [order?.status, runtime]);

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
    return <div className="min-h-screen bg-[#F9FAFB] flex items-center justify-center text-[#00A082] font-bold animate-pulse pb-20">جاري التحميل...</div>;
  }

  if (error || !order) {
    return (
      <div className="min-h-screen bg-[#F9FAFB] flex flex-col items-center justify-center p-6 text-center pb-20 font-sans" dir="rtl">
        <span className="text-5xl mb-4 opacity-50">⚠️</span>
        <h2 className="text-lg font-bold text-slate-900 mb-2">{error || "لم يتم العثور على الطلب."}</h2>
        <button onClick={() => runtime.setMallView("browse")} className="mt-4 text-[#00A082] font-bold underline">
            العودة للقائمة
        </button>
      </div>
    );
  }

  // Map backend status to tracking page status steps
  const currentStatus = order.status || "pending";
  let activeIndex = 0;
  if (currentStatus === "preparing") {
    activeIndex = 1;
  } else if (currentStatus === "done" || currentStatus === "ready") {
    activeIndex = 2; // جاهز للاستلام
  } else if (currentStatus === "completed" || currentStatus === "cancelled") {
    activeIndex = 3; // تم الاستلام
  }

  const orderTime = formatTime(order.created_at);
  const isCounter = order.fulfillment_type === "counter_pickup";

  return (
    <div className="min-h-screen bg-[#F9FAFB] pb-32 font-sans" dir="rtl">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white px-4 py-3 flex items-center border-b border-slate-100">
        <button 
          onClick={() => runtime.setMallView("browse")}
          className="p-2 -mr-2 text-slate-800 hover:bg-slate-50 rounded-full transition-colors shrink-0"
        >
          <ArrowRight className="w-5 h-5" />
        </button>
        <h1 className="text-sm font-extrabold text-slate-900 truncate flex-1 text-center pr-2">تتبع الطلب</h1>
        <div className="w-9" /> {/* Spacer */}
      </header>

      <div className="max-w-md mx-auto px-5 py-6 space-y-6">
        
        {/* Status Tracker */}
        <div className="bg-white rounded-3xl p-6 shadow-[0_8px_30px_rgb(0,0,0,0.03)] border border-slate-100 relative">
          {/* Progress bar background line */}
          <div className="absolute right-[2.2rem] left-[2.2rem] top-[42px] h-[3px] bg-slate-100 -z-0 rounded-full"></div>
          {/* Progress bar active green line */}
          <div 
            className="absolute right-[2.2rem] top-[42px] h-[3px] bg-[#00A082] transition-all duration-700 ease-in-out -z-0 rounded-full"
            style={{ width: `${(activeIndex / (statuses.length - 1)) * 100}%` }}
          ></div>
          
          <div className="flex justify-between relative z-10">
            {statuses.map((status, index) => {
              const isCompleted = index <= activeIndex;
              const isActive = index === activeIndex;
              
              return (
                <div key={status.id} className="flex flex-col items-center gap-2">
                  <div className={`w-9 h-9 rounded-full flex items-center justify-center text-xs transition-all duration-500 border-2 z-10 ${
                    isCompleted 
                      ? "bg-[#00A082] border-[#00A082] text-white shadow-[0_0_12px_rgba(0,160,130,0.25)] ring-4 ring-white" 
                      : "bg-white border-slate-200 text-slate-400 ring-4 ring-white"
                  }`}>
                    {isCompleted ? (
                      <Check className="w-4 h-4 stroke-[3]" />
                    ) : (
                      <span className="font-extrabold text-[11px]">{index + 1}</span>
                    )}
                  </div>
                  <span className={`text-[10px] font-extrabold text-center w-[74px] transition-colors duration-300 ${
                    isActive ? "text-[#00A082] font-black" : isCompleted ? "text-slate-800" : "text-slate-400"
                  }`}>
                    {status.label}
                  </span>
                  <span className="text-[9px] font-bold text-slate-400 min-h-[14px]">
                    {isCompleted ? formatTime(order[status.timestampKey] || order.created_at) : " "}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Pickup Code (If counter_pickup) */}
        {isCounter && (
          <div className="bg-white rounded-3xl p-6 shadow-[0_8px_30px_rgb(0,0,0,0.03)] border border-slate-100 flex flex-col items-center">
            <h3 className="text-sm font-extrabold text-slate-900 mb-2">كود الاستلام</h3>
            <p className="text-xs text-slate-500 mb-5 text-center">قم بإظهار هذا الرمز للموظف عند الكاونتر لاستلام طلبك</p>
            <div className="p-5 bg-slate-50/50 rounded-[28px] border border-slate-100 mb-5 w-[190px] h-[190px] flex items-center justify-center">
              <canvas ref={canvasRef} className="w-[150px] h-[150px] mix-blend-multiply"></canvas>
            </div>
            <div className="text-2xl font-black text-[#0A2540] tracking-widest bg-[#F4F7FC] px-6 py-3 rounded-2xl border border-[#E8EEF9]">
              # {order.id.toString().slice(-4)}
            </div>
          </div>
        )}

        {/* Order Details */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 space-y-4">
          <div className="flex justify-between items-center pb-4 border-b border-slate-100">
            <div>
               <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">رقم الطلب</p>
               <p className="text-sm font-extrabold text-slate-900">#{order.id}</p>
            </div>
            <div className="text-left">
               <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">وقت الطلب</p>
               <p className="text-sm font-extrabold text-slate-900">{orderTime}</p>
            </div>
          </div>
          
          <div className="pb-4 border-b border-slate-100">
             <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">العناصر</p>
             <div className="space-y-2">
                {order.items?.map((item, idx) => (
                   <div key={idx} className="flex justify-between text-sm font-semibold text-slate-700">
                      <span>{item.quantity}x {item.item_name || item.name}</span>
                      <span>{runtime?.formatMoney?.(item.total_price || item.price * item.quantity)}</span>
                   </div>
                ))}
             </div>
          </div>

          <div className="flex justify-between items-center pt-2">
             <span className="text-sm font-extrabold text-slate-900">الإجمالي</span>
             <span className="text-base font-extrabold text-[#00A082]">{runtime?.formatMoney?.(order.total_price)}</span>
          </div>
        </div>

        {/* Restaurant Contact */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
           <h3 className="text-sm font-extrabold text-slate-900 mb-3">تحتاج مساعدة؟</h3>
           <div className="flex gap-3">
               <button className="flex-1 flex items-center justify-center gap-2 bg-slate-50 hover:bg-slate-100 text-slate-700 font-bold py-3 rounded-xl transition-colors text-xs border border-slate-200">
                   <Phone className="w-4 h-4" />
                   اتصال بالمطعم
               </button>
           </div>
        </div>

        {/* Start New Order Button */}
        {(order.status === "done" || order.status === "cancelled") && (
            <button
                onClick={() => {
                    runtime.clearLastOrder();
                    runtime.setMallView("browse");
                }}
                className="w-full bg-[#00A082] hover:bg-[#008c72] text-white font-extrabold py-4 rounded-xl transition-colors shadow-sm text-sm text-center mt-4"
            >
                بدء طلب جديد
            </button>
        )}

      </div>
    </div>
  );
}
