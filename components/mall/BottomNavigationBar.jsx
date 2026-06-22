"use client";

import { useRouter } from "next/navigation";
import { Home, ShoppingCart, Star, Info, LayoutGrid } from "lucide-react";
import { cn } from "../ui/cn";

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
    { id: "home", label: "الرئيسية", icon: Home },
    { id: "cart", label: "السلة", icon: ShoppingCart, badge: runtime.cartCount > 0 ? runtime.cartCount : 0 },
    { id: "ratings", label: "التقييمات", icon: Star },
    { id: "about", label: "المطعم", icon: Info },
    { id: "mall", label: "المول", icon: LayoutGrid },
  ];

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-50 flex justify-center px-4 pb-safe" dir="rtl">
      <div className="pointer-events-auto w-full max-w-md rounded-2xl border border-slate-200/80 bg-white/95 shadow-[0_-4px_24px_rgba(0,0,0,0.08)] backdrop-blur-lg">
        <div className="flex items-center justify-between px-2 py-1.5">
          {tabs.map((tab) => {
            const isActive = tab.id === runtime.mallActiveTab && tab.id !== "mall";
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleTabClick(tab.id)}
                className={cn(
                  "relative flex min-w-[52px] flex-col items-center justify-center rounded-xl px-2 py-2 transition",
                  isActive ? "bg-brand/10 text-brand" : "text-slate-400 hover:text-slate-600",
                )}
              >
                <div className="relative mb-0.5">
                  <Icon className="h-5 w-5" />
                  {tab.badge > 0 ? (
                    <span className="absolute -top-1.5 -right-2 flex h-4 w-4 items-center justify-center rounded-full border border-white bg-red-500 text-[10px] font-bold text-white">
                      {tab.badge}
                    </span>
                  ) : null}
                </div>
                <span className="text-[9px] font-bold leading-none">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>
      <style jsx global>{`
        .pb-safe {
          padding-bottom: max(12px, env(safe-area-inset-bottom, 12px));
        }
      `}</style>
    </div>
  );
}
