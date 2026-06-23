"use client";

import { useRouter } from "next/navigation";
import { Home, ShoppingCart, Star, Info, LayoutGrid } from "lucide-react";
import { cn } from "../ui/cn";
import { useI18n } from "../../lib/i18n/useI18n";
import {
  mallBottomNavInner,
  mallBottomNavShell,
  mallNavItemActive,
  mallNavItemIdle,
} from "./shell/mallClasses";

const ACTIVE_ORDER_WINDOW_MS = 7200000;

function isRecentActiveOrder(lastOrderId, lastOrderStatus, lastOrderPlacedAt) {
  if (!lastOrderId) return false;
  if (lastOrderStatus === "completed" || lastOrderStatus === "cancelled" || lastOrderStatus === "declined") {
    return false;
  }
  return Date.now() - lastOrderPlacedAt < ACTIVE_ORDER_WINDOW_MS;
}

export default function BottomNavigationBar({ runtime, mallSlug }) {
  const router = useRouter();
  const { t, dir } = useI18n();

  const handleTabClick = (tab) => {
    if (tab === "mall") {
      if (mallSlug) {
        router.push(`/mall/${mallSlug}`);
      } else {
        router.push("/");
      }
      return;
    }

    runtime.setMallActiveTab(tab);

    if (tab === "home") runtime.setMallView("browse");
    else if (tab === "cart") {
      const hasActiveOrder = isRecentActiveOrder(
        runtime.lastOrderId,
        runtime.lastOrderStatus,
        runtime.lastOrderPlacedAt,
      );
      if (hasActiveOrder) {
        runtime.setMallView("tracking");
      } else {
        runtime.setMallView("cart");
      }
    } else if (tab === "ratings") runtime.setMallView("ratings");
    else if (tab === "about") runtime.setMallView("about");
  };

  const tabs = [
    { id: "home", labelKey: "mall.nav.home", icon: Home },
    { id: "cart", labelKey: "mall.nav.cart", icon: ShoppingCart, badge: runtime.cartCount > 0 ? runtime.cartCount : 0 },
    { id: "ratings", labelKey: "mall.nav.ratings", icon: Star },
    { id: "about", labelKey: "mall.nav.about", icon: Info },
    { id: "mall", labelKey: "mall.nav.mall", icon: LayoutGrid },
  ];

  return (
    <div className={mallBottomNavShell} dir={dir}>
      <div className={cn(mallBottomNavInner, "justify-between")}>
        {tabs.map((tab) => {
          const isActive = tab.id === runtime.mallActiveTab && tab.id !== "mall";
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleTabClick(tab.id)}
              className={cn(
                "relative flex min-w-[52px] flex-col items-center justify-center px-2 py-2 transition",
                isActive ? mallNavItemActive : mallNavItemIdle,
              )}
            >
              <div className="relative mb-0.5">
                <Icon className="h-5 w-5" />
                {tab.badge > 0 ? (
                  <span className="absolute -top-1.5 -end-2 flex h-4 w-4 items-center justify-center rounded-full border border-white bg-red-500 text-[10px] font-bold text-white">
                    {tab.badge}
                  </span>
                ) : null}
              </div>
              <span className="text-[9px] font-bold leading-none">{t(tab.labelKey)}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
