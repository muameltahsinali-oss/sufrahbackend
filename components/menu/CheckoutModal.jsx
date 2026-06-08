"use client";

import { cn } from "../ui/cn";
import { Modal } from "../ui/Modal";
import { useI18n } from "../../lib/i18n/useI18n";
import { resolveAssetUrl } from "../../lib/api/assetUrl";
import { ArrowRight, Trash2, Clock } from "lucide-react";
import React from "react";

export default function CheckoutModal({ runtime }) {
  const { t } = useI18n();

  // For the new UI we prioritize these fulfillment types for the mall context:
  const isPickup = runtime.fulfillmentType === "counter_pickup" || runtime.fulfillmentType === "takeaway";
  
  const handleToggleFulfillment = (type) => {
      runtime.setFulfillmentType(type);
  };

  const taxAmount = runtime.cartTotal * 0.05; // Dummy 5% tax for display matching screenshot
  const finalTotal = runtime.cartTotal + taxAmount;

  return (
    <Modal
      open={runtime.checkoutOpen && runtime.orderingEnabled}
      onClose={() => {
        if (runtime.placing) return;
        runtime.setCheckoutOpen(false);
      }}
      className="max-w-[min(480px,calc(100%-1rem))] p-0 overflow-hidden bg-[#F9FAFB]"
    >
      <div className="flex flex-col h-[85vh] bg-[#F9FAFB] rounded-t-3xl overflow-hidden relative" dir="rtl">
        {/* Header */}
        <header className="bg-white px-5 py-4 flex items-center justify-between border-b border-slate-100 shrink-0">
          <button 
            onClick={() => runtime.setCheckoutOpen(false)}
            className="text-slate-800 hover:bg-slate-50 p-1 rounded-full transition-colors"
          >
             <ArrowRight className="w-5 h-5" />
          </button>
          <h1 className="text-base font-extrabold text-slate-900">سلة الطلبات</h1>
          <button 
            onClick={runtime.clearCart}
            disabled={runtime.cartLines.length === 0 || runtime.placing}
            className="text-slate-400 hover:text-red-500 disabled:opacity-50 transition-colors p-1"
          >
            <Trash2 className="w-5 h-5" />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-5 py-6 pb-24 space-y-6">
          
          {/* Customer Details */}
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 space-y-4">
              <div>
                  <label className="text-xs font-bold text-slate-700 mb-2 block">الاسم الكامل</label>
                  <input 
                     type="text"
                     value={runtime.customerName}
                     onChange={(e) => runtime.setCustomerName(e.target.value)}
                     placeholder="أدخل الاسم الكامل..."
                     className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm focus:border-[#00A082] focus:ring-1 focus:ring-[#00A082] outline-none transition-colors"
                  />
                  {runtime.fieldErrors?.customerName && (
                      <p className="text-red-500 text-xs mt-1 font-semibold">{runtime.fieldErrors.customerName}</p>
                  )}
              </div>

              <div>
                  <label className="text-xs font-bold text-slate-700 mb-2 block">رقم الهاتف</label>
                  <input 
                     type="text"
                     value={runtime.phone}
                     onChange={(e) => runtime.setPhone(e.target.value)}
                     placeholder="أدخل رقم الهاتف..."
                     className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm focus:border-[#00A082] focus:ring-1 focus:ring-[#00A082] outline-none transition-colors"
                     dir="ltr"
                  />
                  {runtime.fieldErrors?.phone && (
                      <p className="text-red-500 text-xs mt-1 font-semibold">{runtime.fieldErrors.phone}</p>
                  )}
              </div>
          </div>

          {/* Toggle Fulfillment */}
          <div className="flex items-center gap-2 bg-white p-1 rounded-xl shadow-sm border border-slate-100">
            <button 
                onClick={() => handleToggleFulfillment("counter_pickup")}
                className={cn(
                    "flex-1 py-2 text-xs font-bold rounded-lg transition-colors",
                    isPickup ? "bg-[#00A082] text-white" : "bg-transparent text-slate-500 hover:bg-slate-50"
                )}
            >
                استلام من المطعم
            </button>
            <button 
                onClick={() => handleToggleFulfillment("table_delivery")}
                className={cn(
                    "flex-1 py-2 text-xs font-bold rounded-lg transition-colors",
                    !isPickup ? "bg-[#00A082] text-white" : "bg-transparent text-slate-500 hover:bg-slate-50"
                )}
            >
                طلب إلى الطاولة
            </button>
          </div>

          {!isPickup && (
             <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
                 <label className="text-xs font-bold text-slate-700 mb-2 block">رقم الطاولة</label>
                 <input 
                    type="text"
                    value={runtime.address}
                    onChange={(e) => runtime.setAddress(e.target.value)}
                    placeholder="أدخل رقم الطاولة هنا..."
                    className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm focus:border-[#00A082] focus:ring-1 focus:ring-[#00A082] outline-none transition-colors"
                 />
                 {runtime.fieldErrors?.address && (
                     <p className="text-red-500 text-xs mt-1">{runtime.fieldErrors.address}</p>
                 )}
             </div>
          )}

          {runtime.cartLines.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
                <span className="text-4xl mb-4">🛒</span>
                <p className="text-sm font-bold text-slate-500">سلة الطلبات فارغة</p>
            </div>
          ) : (
            <>
              {/* Order Items List */}
              <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
                  {/* Restaurant Header (Dummy info if not available) */}
                  <div className="flex items-center justify-between mb-5 pb-4 border-b border-slate-100">
                      <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-xs border border-slate-200">
                              M
                          </div>
                          <span className="text-sm font-extrabold text-slate-900">المطعم</span>
                      </div>
                      <div className="text-[10px] text-slate-500 flex flex-col items-end">
                          <span className="font-semibold text-slate-400">وقت التحضير المتوقع</span>
                          <span className="font-bold text-slate-700 mt-0.5">20 - 25 دقيقة</span>
                      </div>
                  </div>

                  <div className="space-y-5">
                      {runtime.cartLines.map((l) => (
                          <div key={l.id} className="flex gap-3">
                              {/* Left: Image (Optional) */}
                              <div className="w-16 h-16 rounded-xl bg-slate-50 border border-slate-100 overflow-hidden shrink-0 flex items-center justify-center">
                                  {l.item.image ? (
                                      <img src={resolveAssetUrl(l.item.image)} alt="" className="w-full h-full object-cover" />
                                  ) : (
                                      <span className="text-xl">🍔</span>
                                  )}
                              </div>
                              
                              <div className="flex-1 flex flex-col justify-between py-0.5">
                                  <div>
                                      <h4 className="text-sm font-bold text-slate-900 line-clamp-1">{l.item.name}</h4>
                                      {(l.optionSelections ?? []).length > 0 && (
                                          <p className="text-[10px] text-slate-500 mt-0.5 line-clamp-1">
                                              {l.optionSelections.map(opt => opt.name).join(" - ")}
                                          </p>
                                      )}
                                      {(l.preferenceSelections ?? []).length > 0 && (
                                          <p className="text-[10px] text-slate-500 mt-0.5 line-clamp-1">
                                            {(l.preferenceSelections ?? [])
                                                .map((entry) => {
                                                if (entry.text) return `${entry.groupName}: ${entry.text}`;
                                                return `${entry.groupName}: ${(entry.values ?? []).join(" / ")}`;
                                                })
                                                .join(" · ")}
                                          </p>
                                      )}
                                  </div>
                                  
                                  <div className="flex items-center justify-between mt-2">
                                      <span className="text-xs font-extrabold text-slate-900">{runtime.formatMoney(l.unitPrice)}</span>
                                      
                                      {/* Quantity Controls */}
                                      <div className="flex items-center gap-3 bg-slate-50 border border-slate-100 rounded-lg px-2 py-1">
                                          <button 
                                            onClick={() => runtime.setQty(l.id, l.quantity - 1)}
                                            className="text-slate-500 hover:text-[#00A082] transition-colors"
                                          >
                                            −
                                          </button>
                                          <span className="text-xs font-bold text-slate-900 min-w-[12px] text-center">{l.quantity}</span>
                                          <button 
                                            onClick={() => runtime.setQty(l.id, l.quantity + 1)}
                                            className="text-slate-500 hover:text-[#00A082] transition-colors"
                                          >
                                            +
                                          </button>
                                      </div>
                                  </div>
                              </div>
                          </div>
                      ))}
                  </div>
              </div>

              {/* Order Notes */}
              <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
                  <label className="text-xs font-bold text-slate-700 mb-2 block">ملاحظات (اختياري)</label>
                  <textarea 
                    value={runtime.customerNote}
                    onChange={(e) => runtime.setCustomerNote(e.target.value)}
                    placeholder="اكتب ملاحظاتك هنا..."
                    className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-xs outline-none focus:border-[#00A082] transition-colors min-h-[80px]"
                  />
              </div>

              {/* Order Summary */}
              <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 space-y-3">
                  <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-500 font-semibold">المجموع الفرعي</span>
                      <span className="text-slate-900 font-bold">{runtime.formatMoney(runtime.cartTotal)}</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-500 font-semibold">الضريبة (5%)</span>
                      <span className="text-slate-900 font-bold">{runtime.formatMoney(taxAmount)}</span>
                  </div>
                  <div className="flex justify-between items-center text-sm pt-3 border-t border-slate-100">
                      <span className="text-slate-900 font-extrabold">المجموع الكلي</span>
                      <span className="text-[#00A082] font-extrabold text-base">{runtime.formatMoney(finalTotal)}</span>
                  </div>
              </div>
            </>
          )}

        </div>

        {/* Bottom Bar Checkout Button */}
        <div className="absolute bottom-0 left-0 right-0 p-4 bg-white border-t border-slate-100 shadow-[0_-8px_20px_rgba(0,0,0,0.03)] z-10 pb-safe">
            <button
                onClick={runtime.placeOrder}
                disabled={!runtime.canPlace || runtime.cartLines.length === 0}
                className="w-full bg-[#00A082] hover:bg-[#008c72] disabled:opacity-50 disabled:cursor-not-allowed text-white font-extrabold py-4 px-6 rounded-2xl flex items-center justify-between transition-colors shadow-sm"
            >
                <span>{runtime.placing ? "جاري الإرسال..." : "إتمام الطلب"}</span>
                <span>{runtime.formatMoney(finalTotal)}</span>
            </button>
            {runtime.error && (
                <p className="text-red-500 text-xs text-center mt-2 font-semibold">{runtime.error}</p>
            )}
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
