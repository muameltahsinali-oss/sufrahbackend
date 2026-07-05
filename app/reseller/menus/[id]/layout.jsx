"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, usePathname } from "next/navigation";
import { useRouter } from "next/navigation";
import ResellerMenuSubNav from "../../../../components/reseller/ResellerMenuSubNav";
import { menuApi } from "../../../../features/menu/menu.api";
import { useMenuContext } from "../../../../store/menuContext";
import { useI18n } from "../../../../lib/i18n/useI18n";
import { Skeleton } from "../../../../components/ui/Skeleton";

function ResellerMenuEditLayoutInner({ children }) {
  const params = useParams();
  const pathname = usePathname();
  const router = useRouter();
  const { t } = useI18n();
  const menuId = Number(params?.id);
  const setActiveMenu = useMenuContext((s) => s.setActiveMenu);
  const activeMenu = useMenuContext((s) => s.activeMenu);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const isTransfer = pathname?.endsWith("/transfer");

  useEffect(() => {
    if (!menuId) return;
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError("");
      try {
        const res = await menuApi.getMenu(menuId);
        const menu = res?.data;
        if (!menu) throw new Error(t("reseller.menus.notFound"));
        if (menu.status && menu.status !== "draft" && !isTransfer) {
          throw new Error(t("reseller.menus.notDraft"));
        }
        if (!cancelled) {
          setActiveMenu(menu);
          setLoading(false);
        }
      } catch (e) {
        if (!cancelled) {
          setError(e?.message || t("reseller.error.load"));
          setLoading(false);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [menuId, setActiveMenu, t, isTransfer]);

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-full max-w-lg" />
        <Skeleton className="min-h-[240px] w-full rounded-2xl" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
        <p>{error}</p>
        <button
          type="button"
          onClick={() => router.push("/reseller/menus")}
          className="mt-2 text-sm font-semibold underline"
        >
          {t("reseller.menus.back")}
        </button>
      </div>
    );
  }

  return (
    <div>
      {!isTransfer ? <ResellerMenuSubNav menuId={menuId} menuName={activeMenu?.name} /> : null}
      {children}
    </div>
  );
}

export default function ResellerMenuEditLayout({ children }) {
  return (
    <Suspense fallback={<Skeleton className="h-10 w-full max-w-lg" />}>
      <ResellerMenuEditLayoutInner>{children}</ResellerMenuEditLayoutInner>
    </Suspense>
  );
}
