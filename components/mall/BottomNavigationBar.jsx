"use client";

import { Home, ShoppingCart, Star, Info, LayoutGrid } from "lucide-react";
import { cn } from "../ui/cn";
import { useRouter } from "next/navigation";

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
  
  // Depending on whether we have mallSlug, the "Mall" tab action varies
  const handleTabClick = (tab) => {
    if (tab === "mall") {
       if (mallSlug) {
           router.push(`/mall/${mallSlug}`);
       } else {
           router.push("/");
       }
       return;
    }
    
    // Change active tab inside runtime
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
    }
    else if (tab === "ratings") runtime.setMallView("ratings");
    else if (tab === "about") runtime.setMallView("about");
  };

  const tabs = [
    { id: "home", label: "الرئيسية", icon: Home },
    { id: "cart", label: "سلة الطلبات", icon: ShoppingCart, badge: runtime.cartCount > 0 ? runtime.cartCount : 0 },
    { id: "ratings", label: "التقييمات", icon: Star },
    { id: "about", label: "حول المطعم", icon: Info },
    { id: "mall", label: "المول", icon: LayoutGrid }
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-slate-100 shadow-[0_-8px_20px_rgba(0,0,0,0.03)] pb-safe" dir="rtl">
      <div className="max-w-md mx-auto px-4 py-2 flex items-center justify-between">
        {tabs.map((tab) => {
          const isActive = tab.id === runtime.mallActiveTab && tab.id !== "mall";
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => handleTabClick(tab.id)}
              className={cn(
                "flex flex-col items-center justify-center min-w-[56px] py-1 transition-colors relative",
                isActive ? "text-[#00A082]" : "text-slate-400 hover:text-slate-600"
              )}
            >
              <div className="relative mb-1">
                 <Icon className="w-5 h-5" />
                 {tab.badge > 0 && (
                     <span className="absolute -top-1.5 -right-2 bg-red-500 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center border border-white">
                         {tab.badge}
                     </span>
                 )}
              </div>
              <span className="text-[10px] font-bold">{tab.label}</span>
            </button>
          );
        })}
      </div>
      <style jsx global>{`
          .pb-safe {
              padding-bottom: env(safe-area-inset-bottom, 16px);
          }
      `}</style>
    </div>
  );
}
