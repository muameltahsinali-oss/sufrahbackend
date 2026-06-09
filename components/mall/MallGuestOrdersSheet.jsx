"use client";

import { useState } from "react";
import Link from "next/link";
import { menuApi } from "../../features/menu/menu.api";

export default function MallGuestOrdersSheet({ mallSlug, open, onClose }) {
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
      if (list.length === 0) setError("لا توجد طلبات مرتبطة بهذا الرقم في المول.");
    } catch (err) {
      setError(err?.message || "تعذر البحث عن الطلبات.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 sm:items-center">
      <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl" dir="rtl">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-bold text-slate-900">طلباتي عبر رقم الهاتف</h3>
          <button
            type="button"
            onClick={onClose}
            className="text-sm font-semibold text-slate-500 hover:text-slate-800"
          >
            إغلاق
          </button>
        </div>

        <form onSubmit={handleLookup} className="space-y-3">
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+9647XXXXXXXX"
            className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm"
            dir="ltr"
          />
          <button
            type="submit"
            disabled={loading || phone.trim().length < 8}
            className="w-full rounded-xl bg-brand py-3 text-sm font-bold text-white disabled:opacity-50"
          >
            {loading ? "جاري البحث..." : "عرض الطلبات"}
          </button>
        </form>

        {error ? <p className="mt-3 text-sm text-rose-600">{error}</p> : null}

        {orders.length > 0 ? (
          <div className="mt-4 space-y-2 max-h-[50vh] overflow-y-auto">
            {orders.map((order) => (
              <Link
                key={order.id || order.tracking_id}
                href={`/mall/order/${encodeURIComponent(order.tracking_id)}`}
                onClick={onClose}
                className="block rounded-xl border border-slate-100 bg-slate-50 p-3 hover:bg-slate-100 transition-colors"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-slate-900">
                    {order.restaurant_name || "مطعم"}
                  </span>
                  <span className="text-xs text-slate-500">{order.status}</span>
                </div>
                <p className="mt-1 text-xs text-slate-500 font-mono" dir="ltr">
                  {order.tracking_id}
                </p>
              </Link>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}
