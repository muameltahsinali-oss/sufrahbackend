"use client";

import Link from "next/link";
import { Bell, Home, Receipt } from "lucide-react";
import { cn } from "../ui/cn";
import { useI18n } from "../../lib/i18n/useI18n";
import { buildMallOrderTrackingHref, readMallLastOrderPointer } from "../../lib/mall/mallLastOrder";
import {
  mallBottomNavInner,
  mallBottomNavShell,
  mallNavItemActive,
  mallNavItemIdle,
} from "./shell/mallClasses";

export default function MallBottomNav({
  mallSlug,
  lastOrderTracking,
  onOrdersClick,
  onAnnouncementsClick,
  announcementsCount = 0,
  activeTab = "home",
}) {
  const { t, dir } = useI18n();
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

  const itemClass = (active) =>
    cn("flex flex-col items-center p-2 transition", active ? mallNavItemActive : mallNavItemIdle);

  return (
    <nav className={mallBottomNavShell} dir={dir}>
      <div className={mallBottomNavInner}>
        <Link href={`/mall/${mallSlug}`} className={itemClass(activeTab === "home")}>
          <Home className="mb-0.5 h-5 w-5" />
          <span className="text-[10px] font-bold leading-none">{t("mall.public.home")}</span>
        </Link>

        {trackingHref ? (
          <Link href={trackingHref} className={itemClass(false)}>
            <Receipt className="mb-0.5 h-5 w-5" />
            <span className="text-[10px] font-bold leading-none">{t("mall.public.myOrders")}</span>
          </Link>
        ) : (
          <button type="button" onClick={onOrdersClick} className={itemClass(false)}>
            <Receipt className="mb-0.5 h-5 w-5" />
            <span className="text-[10px] font-bold leading-none">{t("mall.public.myOrders")}</span>
          </button>
        )}

        <button
          type="button"
          onClick={onAnnouncementsClick}
          className={cn(itemClass(false), "relative")}
        >
          <Bell className="mb-0.5 h-5 w-5" />
          <span className="text-[10px] font-bold leading-none">{t("mall.public.announcements")}</span>
          {announcementsCount > 0 ? (
            <span className="absolute top-1.5 end-3 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white" />
          ) : null}
        </button>
      </div>
    </nav>
  );
}
