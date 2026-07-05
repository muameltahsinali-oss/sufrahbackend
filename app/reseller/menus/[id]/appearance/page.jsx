"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import DesignTab from "../../../../../components/dashboard/menu-edit/DesignTab";
import { menuApi } from "../../../../../features/menu/menu.api";
import { useMenuContext } from "../../../../../store/menuContext";
import { useI18n } from "../../../../../lib/i18n/useI18n";

function AppearanceInner() {
  const params = useParams();
  const menuId = Number(params?.id);
  const { t } = useI18n();
  const setActiveMenu = useMenuContext((s) => s.setActiveMenu);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!menuId) return;
    (async () => {
      const res = await menuApi.getMenu(menuId);
      if (res?.data) {
        setActiveMenu(res.data);
        setReady(true);
      }
    })();
  }, [menuId, setActiveMenu]);

  if (!ready) return <p className="text-sm text-graphite">{t("common.loading")}</p>;

  return (
    <div className="space-y-6">
      <Link href={`/reseller/menus/${menuId}/workspace`} className="text-sm font-medium text-brand underline">
        {t("appearance.page.backToContent")}
      </Link>
      <DesignTab embedded />
    </div>
  );
}

export default function ResellerMenuAppearancePage() {
  return (
    <Suspense fallback={null}>
      <AppearanceInner />
    </Suspense>
  );
}
