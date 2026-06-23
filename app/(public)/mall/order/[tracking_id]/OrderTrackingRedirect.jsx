"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { menuApi } from "../../../../../features/menu/menu.api";
import { buildMallOrderTrackingHref, readMallLastOrderPointer } from "../../../../../lib/mall/mallLastOrder";
import { useI18n } from "../../../../../lib/i18n/useI18n";

export default function OrderTrackingRedirect({ trackingId }) {
  const router = useRouter();
  const { t, dir } = useI18n();
  const [error, setError] = useState("");

  useEffect(() => {
    if (!trackingId) {
      router.replace("/");
      return;
    }

    const stored = readMallLastOrderPointer();
    if (stored?.trackingId === trackingId && stored.menuSlug) {
      const href = buildMallOrderTrackingHref(stored);
      if (href) {
        router.replace(href);
        return;
      }
    }

    menuApi
      .getPublicTrackingOrder(trackingId)
      .then((res) => {
        const order = res?.data;
        const menuSlug = order?.menu?.slug;
        if (!menuSlug) {
          setError(t("mall.tracking.menuNotFound"));
          return;
        }
        const href = buildMallOrderTrackingHref({
          trackingId,
          menuSlug,
          mallSlug: stored?.mallSlug || "",
        });
        router.replace(href || `/${encodeURIComponent(menuSlug)}?track=${encodeURIComponent(trackingId)}`);
      })
      .catch(() => {
        setError(t("mall.tracking.fetchError"));
      });
  }, [trackingId, router, t]);

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F9FAFB] p-6 text-center" dir={dir}>
        <p className="text-sm font-semibold text-slate-700">{error}</p>
      </div>
    );
  }

  return (
    <div
      className="flex min-h-screen items-center justify-center bg-[#F9FAFB] text-brand font-bold animate-pulse"
      dir={dir}
    >
      {t("mall.tracking.loading")}
    </div>
  );
}
