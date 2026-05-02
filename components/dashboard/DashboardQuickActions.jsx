"use client";

import { useRouter } from "next/navigation";
import { useI18n } from "../../lib/i18n/useI18n";
import { cn } from "../ui/cn";

export default function DashboardQuickActions({ pathname, hasActiveMenu, isCashier }) {
  const router = useRouter();
  const { t } = useI18n();

  const show =
    pathname === "/dashboard" ||
    pathname === "/dashboard/menu" ||
    pathname?.startsWith("/dashboard/menu/") ||
    pathname?.startsWith("/dashboard/orders");
  if (!show) return null;

  const go = (href) => () => router.push(href);

  const addDisabled = !hasActiveMenu;
  const styleDisabled = !hasActiveMenu || isCashier;
  const shareDisabled = !hasActiveMenu || isCashier;

  return (
    <div
      className={cn(
        "sticky top-0 z-10 -mx-1 mb-4 flex flex-wrap items-center gap-2 border-b border-black/5 bg-paper/90 px-1 py-2 backdrop-blur-sm transition-opacity duration-200 md:gap-3",
      )}
    >
      <button
        type="button"
        onClick={go("/dashboard/menu?tab=content")}
        disabled={addDisabled}
        className={cn(
          "inline-flex min-h-10 items-center rounded-xl border px-3 py-1.5 text-xs font-semibold shadow-sm transition sm:text-sm",
          addDisabled
            ? "cursor-not-allowed border-black/5 bg-mist/50 text-ash"
            : "border-black/10 bg-white text-ink hover:bg-mist",
        )}
      >
        {t("quickActions.addItem")}
      </button>
      <button
        type="button"
        onClick={go("/dashboard/menu/appearance")}
        disabled={styleDisabled}
        className={cn(
          "inline-flex min-h-10 items-center rounded-xl border px-3 py-1.5 text-xs font-semibold shadow-sm transition sm:text-sm",
          styleDisabled
            ? "cursor-not-allowed border-black/5 bg-mist/50 text-ash"
            : "border-black/10 bg-white text-ink hover:bg-mist",
        )}
      >
        {t("quickActions.design")}
      </button>
      <button
        type="button"
        onClick={go("/dashboard/menu?tab=share")}
        disabled={shareDisabled}
        className={cn(
          "inline-flex min-h-10 items-center rounded-xl border px-3 py-1.5 text-xs font-semibold shadow-sm transition sm:text-sm",
          shareDisabled
            ? "cursor-not-allowed border-black/5 bg-mist/50 text-ash"
            : "border-black/10 bg-white text-ink hover:bg-mist",
        )}
      >
        {t("quickActions.share")}
      </button>
      <button
        type="button"
        onClick={go("/dashboard/orders")}
        disabled={!hasActiveMenu}
        className={cn(
          "inline-flex min-h-10 items-center rounded-xl border px-3 py-1.5 text-xs font-semibold shadow-sm transition sm:text-sm",
          !hasActiveMenu
            ? "cursor-not-allowed border-black/5 bg-mist/50 text-ash"
            : "border-black/10 bg-white text-ink hover:bg-mist",
        )}
      >
        {t("quickActions.orders")}
      </button>
    </div>
  );
}
