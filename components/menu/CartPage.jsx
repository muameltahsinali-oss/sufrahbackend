"use client";

import { cn } from "../ui/cn";
import { resolveAssetUrl } from "../../lib/api/assetUrl";
import { ArrowRight, Trash2, Clock } from "lucide-react";

export default function CartPage({ runtime }) {
  // For the new UI we prioritize these fulfillment types for the mall context:
  const isPickup = runtime.fulfillmentType === "counter_pickup" || runtime.fulfillmentType === "takeaway";
  
  const handleToggleFulfillment = (type) => {
      runtime.setFulfillmentType(type);
  };

  const taxAmount = runtime.cartTotal * 0.05; // Dummy 5% tax for display matching screenshot
  const finalTotal = runtime.cartTotal + taxAmount;

  return (
    <div className="min-h-screen bg-[#F9FAFB] pb-32 font-sans" dir="rtl">
        {/* Header */}
        <header className="sticky top-0 z-40 bg-white px-4 py-3 flex items-center justify-between border-b border-slate-100 shrink-0">
          <button 
            onClick={() => runtime.setMallView("browse")}
            className="text-slate-800 hover:bg-slate-50 p-2 -mr-2 rounded-full transition-colors"
          >
             <ArrowRight className="w-5 h-5" />
          </button>
          <h1 className="text-base font-extrabold text-slate-900">سلة الطلبات</h1>
          <button 
            onClick={runtime.clearCart}
            disabled={runtime.cartLines.length === 0 || runtime.placing}
            className="text-slate-400 hover:text-red-500 disabled:opacity-50 transition-colors p-2 -ml-2"
          >
            <Trash2 className="w-5 h-5" />
          </button>
        </header>

        <div className="max-w-md mx-auto px-5 py-6 space-y-6">
          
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
            <div className="flex flex-col items-center justify-center py-20 text-center">
                <span className="text-5xl mb-4 opacity-50">🛒</span>
                <p className="text-sm font-bold text-slate-500">سلة الطلبات فارغة</p>
                <button 
                    onClick={() => runtime.setMallView("browse")}
                    className="mt-6 text-[#00A082] font-bold underline text-sm"
                >
                    تصفح المنيو لإضافة أصناف
                </button>
            </div>
          ) : (
            <>
              {/* Order Items List */}
              <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
                  {/* Restaurant Header (Dummy info if not available) */}
                  <div className="flex items-center gap-3 mb-5 pb-5 border-b border-slate-100">
                      <div className="w-10 h-10 rounded-full bg-slate-100 overflow-hidden shrink-0">
                          {runtime.menu?.settings?.logo ? (
                              <img src={resolveAssetUrl(runtime.menu.settings.logo)} className="w-full h-full object-cover" alt="" />
                          ) : (
                              <div className="w-full h-full flex items-center justify-center text-lg">🍔</div>
                          )}
                      </div>
                      <div>
                          <h3 className="text-sm font-extrabold text-slate-900">{runtime.menu?.name || "المطعم"}</h3>
                          <div className="flex items-center text-[10px] text-slate-500 mt-1 font-semibold gap-1">
                              <Clock className="w-3 h-3" />
                              <span>وقت التحضير المتوقع: 15-20 دقيقة</span>
                          </div>
                      </div>
                  </div>

                  <div className="space-y-5">
                      {runtime.cartLines.map(line => (
                          <div key={line.key} className="flex gap-4">
                              {/* Quantity Controls */}
                              <div className="flex flex-col items-center justify-between bg-slate-50 rounded-full p-1 shrink-0 w-8 h-[90px] border border-slate-100">
                                  <button 
                                      onClick={() => runtime.setQty(line.id, line.quantity + 1)}
                                      className="w-6 h-6 rounded-full bg-white shadow-sm flex items-center justify-center text-slate-700 hover:text-[#00A082] transition-colors"
                                  >
                                      <span className="text-sm font-bold leading-none">+</span>
                                  </button>
                                  <span className="text-xs font-bold text-slate-900">{line.quantity}</span>
                                  <button 
                                      onClick={() => runtime.setQty(line.id, line.quantity - 1)}
                                      className="w-6 h-6 rounded-full bg-white shadow-sm flex items-center justify-center text-slate-700 hover:text-red-500 transition-colors"
                                  >
                                      <span className="text-sm font-bold leading-none">-</span>
                                  </button>
                              </div>

                              {/* Item Info */}
                              <div className="flex-1 flex flex-col justify-center">
                                  <div className="flex justify-between items-start mb-1">
                                      <h4 className="text-sm font-bold text-slate-900 line-clamp-2 leading-tight">
                                          {line.item.name}
                                      </h4>
                                      <span className="text-sm font-extrabold text-slate-900 mr-3 whitespace-nowrap">
                                          {runtime?.formatMoney?.(line.lineTotal)}
                                      </span>
                                  </div>
                                  
                                  {line.optionSelections?.length > 0 && (
                                      <p className="text-[11px] text-slate-500 font-semibold mt-1 leading-relaxed">
                                          {line.optionSelections.map(o => o.name).join('، ')}
                                      </p>
                                  )}
                                  {line.preferenceSelections?.length > 0 && (
                                      <p className="text-[11px] text-slate-500 font-semibold mt-1 leading-relaxed">
                                          {line.preferenceSelections.map((p) => {
                                              const v = Array.isArray(p.values) ? p.values.join('، ') : p.text;
                                              return v ? `${p.groupName}: ${v}` : '';
                                          }).filter(Boolean).join(' | ')}
                                      </p>
                                  )}
                              </div>
                          </div>
                      ))}
                  </div>

                  <div className="mt-5 pt-4 border-t border-slate-100">
                     <button className="text-xs font-bold text-[#00A082] hover:text-[#008c72] transition-colors flex items-center gap-1">
                         <span className="text-lg leading-none">+</span>
                         <span>إضافة ملاحظة للطلب</span>
                     </button>
                  </div>
              </div>

              {/* Bill Summary */}
              <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
                  <h3 className="text-sm font-extrabold text-slate-900 mb-4">ملخص الفاتورة</h3>
                  <div className="space-y-3">
                      <div className="flex justify-between text-xs font-semibold text-slate-500">
                          <span>المجموع الفرعي</span>
                          <span>{runtime?.formatMoney?.(runtime.cartTotal)}</span>
                      </div>
                      <div className="flex justify-between text-xs font-semibold text-slate-500">
                          <span>الضريبة (5%)</span>
                          <span>{runtime?.formatMoney?.(taxAmount)}</span>
                      </div>
                      <div className="pt-3 mt-3 border-t border-slate-100 flex justify-between items-center">
                          <span className="text-sm font-extrabold text-slate-900">الإجمالي</span>
                          <span className="text-base font-extrabold text-[#00A082]">{runtime?.formatMoney?.(finalTotal)}</span>
                      </div>
                  </div>
              </div>

            </>
          )}
        </div>

        {/* Bottom Checkout Button */}
        {runtime.cartLines.length > 0 && (
            <div className="fixed bottom-[60px] left-0 right-0 p-4 bg-white border-t border-slate-100 shadow-[0_-8px_20px_rgba(0,0,0,0.03)] z-40 pb-safe">
                <div className="max-w-md mx-auto">
                    <button
                        onClick={() => runtime.placeOrder()}
                        disabled={runtime.placing || runtime.checkoutError}
                        className="w-full bg-[#00A082] hover:bg-[#008c72] disabled:opacity-50 disabled:cursor-not-allowed text-white font-extrabold py-4 px-6 rounded-2xl flex items-center justify-between transition-colors shadow-sm"
                    >
                        <span>{runtime.placing ? "جاري التأكيد..." : "تأكيد الطلب"}</span>
                        <span>{runtime?.formatMoney?.(finalTotal)}</span>
                    </button>
                </div>
            </div>
        )}
    </div>
  );
}
