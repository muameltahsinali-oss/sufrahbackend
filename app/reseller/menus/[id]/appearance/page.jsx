"use client";

import { Suspense } from "react";
import { useParams } from "next/navigation";
import DesignTab from "../../../../../components/dashboard/menu-edit/DesignTab";

function AppearanceInner() {
  const params = useParams();
  const menuId = Number(params?.id);
  const fallbackHref = `/reseller/menus/${menuId}/workspace`;

  return <DesignTab embedded fallbackHref={fallbackHref} />;
}

export default function ResellerMenuAppearancePage() {
  return (
    <Suspense fallback={null}>
      <AppearanceInner />
    </Suspense>
  );
}
