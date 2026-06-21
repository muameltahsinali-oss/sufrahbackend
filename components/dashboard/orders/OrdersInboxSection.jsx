"use client";

import OrderCard from "./OrderCard";

export default function OrdersInboxSection({
  title,
  orders,
  menuSettings,
  menuPhone,
  menuWhatsapp,
  t,
  locale,
  formatPrice,
  highlightIds,
  busyId,
  onDetails,
  onAction,
  compact = false,
}) {
  if (!orders.length) return null;

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-zinc-900">{title}</h2>
        <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-xs font-semibold text-zinc-600">{orders.length}</span>
      </div>
      <div className="space-y-3">
        {orders.map((order) => (
          <OrderCard
            key={order.id}
            order={order}
            menuSettings={menuSettings}
            menuPhone={menuPhone}
            menuWhatsapp={menuWhatsapp}
            t={t}
            locale={locale}
            formatPrice={formatPrice}
            highlighted={highlightIds?.has(order.id)}
            busy={busyId === order.id}
            compact={compact}
            onDetails={() => onDetails(order)}
            onAction={(next) => onAction(order.id, next)}
          />
        ))}
      </div>
    </section>
  );
}
