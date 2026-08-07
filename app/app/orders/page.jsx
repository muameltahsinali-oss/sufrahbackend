"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import OrdersWorkspace from "../../../components/dashboard/orders/OrdersWorkspace";
import { getAuthUser } from "../../../lib/authSession";
import { useMenuContext } from "../../../store/menuContext";

export default function RestaurantAppOrdersPage() {
  const router = useRouter();
  const activeMenu = useMenuContext((s) => s.activeMenu);
  const user = getAuthUser();

  useEffect(() => {
    if (String(user?.role || "").toLowerCase() === "owner" && !activeMenu?.id) {
      router.replace("/app/select-menu");
    }
  }, [activeMenu?.id, router, user?.role]);

  return (
    <div className="-mx-1">
      <OrdersWorkspace settingsHref="/app/account" qrHref="/app/account" />
    </div>
  );
}
