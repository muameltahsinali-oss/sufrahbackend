"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import MenuWorkspace from "../../../../../components/dashboard/menu-edit/MenuWorkspace";
import { menuApi } from "../../../../../features/menu/menu.api";
import { useMenuContext } from "../../../../../store/menuContext";
import { Skeleton } from "../../../../../components/ui/Skeleton";
import { useI18n } from "../../../../../lib/i18n/useI18n";

function ResellerMenuWorkspaceInner() {
  const params = useParams();
  const menuId = Number(params?.id);
  const { t } = useI18n();
  const setActiveMenu = useMenuContext((s) => s.setActiveMenu);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!menuId) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await menuApi.getMenu(menuId);
        const menu = res?.data;
        if (!menu) throw new Error(t("reseller.menus.notFound"));
        if (!cancelled) {
          setActiveMenu(menu);
          setReady(true);
        }
      } catch (e) {
        if (!cancelled) setError(e?.message || t("reseller.error.load"));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [menuId, setActiveMenu, t]);

  if (error) return <p className="text-sm text-red-700">{error}</p>;
  if (!ready) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-full max-w-md" />
        <Skeleton className="min-h-[320px] w-full rounded-2xl" />
      </div>
    );
  }

  return <MenuWorkspace />;
}

export default function ResellerMenuWorkspacePage() {
  return (
    <Suspense fallback={null}>
      <ResellerMenuWorkspaceInner />
    </Suspense>
  );
}
