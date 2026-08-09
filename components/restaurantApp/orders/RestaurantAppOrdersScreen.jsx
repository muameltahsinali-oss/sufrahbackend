"use client";

import { useEffect } from "react";
import { useOrdersPage } from "../../dashboard/orders/useOrdersPage";
import { enableKeepAwake, disableKeepAwake } from "../../../lib/native/keepAwake";
import MobileOrderCard from "./MobileOrderCard";
import MobileOrdersFilterBar from "./MobileOrdersFilterBar";
import MobileOrderDetailSheet from "./MobileOrderDetailSheet";

export default function RestaurantAppOrdersScreen() {
  const o = useOrdersPage();

  useEffect(() => {
    let active = true;
    enableKeepAwake().catch(() => {});
    return () => {
      active = false;
      disableKeepAwake().catch(() => {});
      void active;
    };
  }, []);

  return (
    <div className="space-y-3" onClickCapture={() => o.unlockAudio()}>
      {o.showSoundBanner ? (
        <button
          type="button"
          onClick={o.unlockAudio}
          className="flex w-full items-center justify-between gap-2 rounded-2xl bg-zinc-900 px-4 py-3 text-start text-sm font-semibold text-white"
        >
          <span>تفعيل تنبيه الصوت للطلبات الجديدة</span>
          <span className="rounded-full bg-white/15 px-2 py-0.5 text-[11px]">اضغط</span>
        </button>
      ) : null}

      <div className="flex items-end justify-between gap-2">
        <div>
          <h1 className="text-xl font-bold text-zinc-900">الطلبات</h1>
          <p className="text-xs text-zinc-500">
            {o.activeMenu?.name ? o.activeMenu.name : "اختر مطعماً لعرض الطلبات"}
          </p>
        </div>
        <button
          type="button"
          onClick={() => o.fetchOrders?.()}
          className="rounded-full border border-zinc-200 bg-white px-3 py-1.5 text-xs font-bold text-zinc-600"
        >
          تحديث
        </button>
      </div>

      <MobileOrdersFilterBar
        filterId={o.filterId}
        setFilterId={o.setFilterId}
        filterCounts={o.filterCounts}
        t={o.t}
      />

      <div className="relative">
        <input
          value={o.searchQuery}
          onChange={(e) => o.setSearchQuery(e.target.value)}
          placeholder="بحث بالاسم أو الهاتف أو الرقم…"
          className="w-full rounded-2xl border border-zinc-200 bg-white px-4 py-3 text-sm outline-none ring-brand/30 focus:ring-2"
        />
      </div>

      {o.showInlineError ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-900">
          {o.error}
        </div>
      ) : null}

      {o.showBlockingError ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          <p className="font-bold">تعذر تحميل الطلبات</p>
          <p className="mt-1 text-xs">{o.error}</p>
          <button
            type="button"
            className="mt-3 rounded-full bg-red-700 px-4 py-2 text-xs font-bold text-white"
            onClick={() => o.fetchOrders?.()}
          >
            إعادة المحاولة
          </button>
        </div>
      ) : null}

      {o.showInitialLoading ? (
        <div className="space-y-3 py-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl bg-zinc-200/70" />
          ))}
        </div>
      ) : null}

      {!o.showInitialLoading && !o.showBlockingError && !o.hasVisibleOrders ? (
        <div className="rounded-2xl border border-dashed border-zinc-300 bg-white px-4 py-10 text-center">
          <p className="text-sm font-bold text-zinc-800">لا توجد طلبات هنا</p>
          <p className="mt-1 text-xs text-zinc-500">الطلبات الجديدة ستظهر فوراً عند وصولها</p>
        </div>
      ) : null}

      <div className="space-y-3 pb-2">
        {o.visibleOrders?.map((order) => (
          <MobileOrderCard
            key={order.id}
            order={order}
            menuSettings={o.menuSettings}
            t={o.t}
            locale={o.locale}
            formatPrice={o.formatPrice}
            highlighted={o.highlightIds?.has?.(order.id)}
            busy={o.busyId === order.id}
            onOpen={o.setSelectedOrder}
            onAction={o.requestStatusChange}
          />
        ))}
      </div>

      <MobileOrderDetailSheet
        order={o.selectedOrder}
        open={Boolean(o.selectedOrder)}
        onClose={() => o.setSelectedOrder(null)}
        menuSettings={o.menuSettings}
        t={o.t}
        locale={o.locale}
        formatPrice={o.formatPrice}
        busy={o.busyId === o.selectedOrder?.id}
        onAction={(id, status) => {
          o.requestStatusChange(id, status);
          if (status === "cancelled" || status === "completed") o.setSelectedOrder(null);
        }}
      />

      {o.confirm ? (
        <div className="fixed inset-0 z-[70] flex items-end justify-center bg-black/40 px-3 sm:items-center">
          <div className="w-full max-w-md rounded-3xl bg-white p-5 shadow-xl" style={{ marginBottom: "env(safe-area-inset-bottom)" }}>
            <h3 className="text-base font-bold text-zinc-900">تأكيد الإجراء</h3>
            <p className="mt-2 text-sm text-zinc-600">
              هل تريد تحديث الطلب #{o.confirm.orderId} إلى «
              {o.t(`order.status.${o.confirm.nextStatus}`) === `order.status.${o.confirm.nextStatus}`
                ? o.confirm.nextStatus
                : o.t(`order.status.${o.confirm.nextStatus}`)}
              »؟
            </p>
            <div className="mt-4 flex gap-2">
              <button
                type="button"
                className="min-h-11 flex-1 rounded-xl border border-zinc-200 text-sm font-bold"
                onClick={() => o.setConfirm(null)}
              >
                إلغاء
              </button>
              <button
                type="button"
                className="min-h-11 flex-1 rounded-xl bg-zinc-900 text-sm font-bold text-white"
                onClick={() => o.setStatus(o.confirm.orderId, o.confirm.nextStatus)}
              >
                تأكيد
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
