"use client";

export default function OrdersHeader({ t }) {
  return (
    <div className="min-w-0">
      <h1 className="truncate text-lg font-semibold tracking-tight text-zinc-900">{t("orders.title")}</h1>
      <p className="text-sm text-zinc-600">{t("orders.subtitle")}</p>
    </div>
  );
}
