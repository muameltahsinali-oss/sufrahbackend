"use client";

import OrdersWorkspace from "../../../components/dashboard/orders/OrdersWorkspace";

export default function OrdersPage() {
  return (
    <OrdersWorkspace
      settingsHref="/dashboard/menu/settings"
      qrHref="/dashboard/menu/qr"
    />
  );
}
