"use client";

import OrdersWorkspace from "../../../components/dashboard/orders/OrdersWorkspace";

export default function TenantOrdersPage() {
  return (
    <OrdersWorkspace
      settingsHref="/tenant-dashboard/menu/settings"
      qrHref="/tenant-dashboard/menu/qr"
    />
  );
}
