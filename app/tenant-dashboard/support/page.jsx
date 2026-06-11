"use client";

import { useMenuContext } from "../../../store/menuContext";
import SupportWorkspace from "../../../components/support/SupportWorkspace";

export default function TenantSupportPage() {
  const activeMenu = useMenuContext((s) => s.activeMenu);

  return (
    <SupportWorkspace
      audience="tenant"
      menuId={activeMenu?.id ?? null}
      menuName={activeMenu?.name ?? ""}
    />
  );
}
