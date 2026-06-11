"use client";

import { getAuthUser } from "../../../lib/authSession";
import { useMenuContext } from "../../../store/menuContext";
import SupportWorkspace from "../../../components/support/SupportWorkspace";

export default function DashboardSupportPage() {
  const activeMenu = useMenuContext((s) => s.activeMenu);
  const user = getAuthUser();
  const audience = user?.role === "cashier" ? "cashier" : "owner";

  return (
    <SupportWorkspace
      audience={audience}
      menuId={activeMenu?.id ?? null}
      menuName={activeMenu?.name ?? ""}
    />
  );
}
