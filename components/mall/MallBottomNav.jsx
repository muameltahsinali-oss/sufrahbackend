"use client";

import Link from "next/link";
import { Bell, Home, Receipt } from "lucide-react";
import { cn } from "../ui/cn";
import { useI18n } from "../../lib/i18n/useI18n";
import { buildMallOrderTrackingHref, readMallLastOrderPointer } from "../../lib/mall/mallLastOrder";

export default function MallBottomNav({
  mallSlug,
  lastOrderTracking,
  onOrdersClick,
  onAnnouncementsClick,
  announcementsCount = 0,
  activeTab = "home",
}) {
  const { t } = useI18n();
  const trackingHref = (() => {
    const pointer = readMallLastOrderPointer();
    if (pointer?.trackingId && pointer.menuSlug) {
      return buildMallOrderTrackingHref({
        trackingId: pointer.trackingId,
        menuSlug: pointer.menuSlug,
        mallSlug: pointer.mallSlug || mallSlug,
      });
    }
    if (lastOrderTracking) {
      return `/mall/order/${encodeURIComponent(lastOrderTracking)}`;
    }
    return null;
  })();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200/80 bg-white/95 px-6 py-2 pb-safe backdrop-blur-lg" dir="rtl">
      <div className="mx-auto flex max-w-lg items-center justify-around">
        <Link
          href={`/mall/${mallSlug}`}
          className={cn(
            "flex flex-col items-center p-2 transition",
            activeTab === "home" ? "text-brand" : "text-slate-500 hover:text-slate-800",
          )}
        >
          <Home className="mb-0.5 h-6 w-6" />
          <span className="text-[10px] font-bold">{t("mall.public.home")}</span>
        </Link>

        {trackingHref ? (
          <Link
            href={trackingHref}
            className="flex flex-col items-center p-2 text-slate-500 transition hover:text-slate-800"
          >
            <Receipt className="mb-0.5 h-6 w-6" />
            <span className="text-[10px] font-bold">{t("mall.public.myOrders")}</span>
          </Link>
        ) : (
          <button
            type="button"
            onClick={onOrdersClick}
            className="flex flex-col items-center p-2 text-slate-500 transition hover:text-slate-800"
          >
            <Receipt className="mb-0.5 h-6 w-6" />
            <span className="text-[10px] font-bold">{t("mall.public.myOrders")}</span>
          </button>
        )}

        <button
          type="button"
          onClick={onAnnouncementsClick}
          className="relative flex flex-col items-center p-2 text-slate-500 transition hover:text-slate-800"
        >
          <Bell className="mb-0.5 h-6 w-6" />
          <span className="text-[10px] font-bold">{t("mall.public.announcements")}</span>
          {announcementsCount > 0 ? (
            <span className="absolute top-1.5 right-3 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white" />
          ) : null}
        </button>
      </div>
      <style jsx global>{`
        .pb-safe { padding-bottom: env(safe-area-inset-bottom, 16px); }
      `}</style>
    </nav>
  );
}
