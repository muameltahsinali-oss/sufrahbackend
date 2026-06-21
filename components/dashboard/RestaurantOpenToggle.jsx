"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Switch } from "../ui/Switch";
import { cn } from "../ui/cn";
import { useToastStore } from "../ui/toastStore";
import { menuApi } from "../../features/menu/menu.api";
import { useMenuContext } from "../../store/menuContext";
import { normalizeMenuSettings } from "../../lib/menuSettings";
import { manualAcceptingOrders } from "../../lib/menuOperatingStatus";

function coerceMenuSettings(settings) {
  if (typeof settings === "string") {
    try {
      const parsed = JSON.parse(settings);
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch {
      return {};
    }
  }
  return settings && typeof settings === "object" ? settings : {};
}

function menuWithAcceptingOrders(menu, acceptingOrders) {
  const baseSettings = coerceMenuSettings(menu?.settings);
  return {
    ...menu,
    settings: normalizeMenuSettings({
      ...baseSettings,
      accepting_orders: acceptingOrders,
    }),
  };
}

export default function RestaurantOpenToggle({ t, className, compact = false }) {
  const pushToast = useToastStore((s) => s.push);
  const activeMenu = useMenuContext((s) => s.activeMenu);
  const setActiveMenu = useMenuContext((s) => s.setActiveMenu);
  const refreshActiveMenu = useMenuContext((s) => s.refreshActiveMenu);
  const [busy, setBusy] = useState(false);
  const [pendingOpen, setPendingOpen] = useState(null);
  const busyRef = useRef(false);

  useEffect(() => {
    busyRef.current = busy;
  }, [busy]);

  useEffect(() => {
    if (!activeMenu?.id) return;

    void refreshActiveMenu();

    const sync = () => {
      if (busyRef.current) return;
      void refreshActiveMenu();
    };
    const onVisible = () => {
      if (document.visibilityState === "visible") sync();
    };

    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("focus", sync);
    const timer = window.setInterval(sync, 20000);

    return () => {
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("focus", sync);
      window.clearInterval(timer);
    };
  }, [activeMenu?.id, refreshActiveMenu]);

  const storeOpen = useMemo(() => manualAcceptingOrders(activeMenu), [activeMenu]);
  const isOpen = pendingOpen ?? storeOpen;

  async function toggleAcceptingOrders(next) {
    if (!activeMenu?.id || busy) return;

    const previousMenu = activeMenu;
    const optimisticMenu = menuWithAcceptingOrders(activeMenu, next);

    setPendingOpen(next);
    setActiveMenu(optimisticMenu);
    setBusy(true);

    try {
      const menuRes = await menuApi.getMenu(activeMenu.id);
      const serverMenu = menuRes?.data ?? menuRes;
      const mergedSettings = normalizeMenuSettings({
        ...coerceMenuSettings(serverMenu?.settings ?? activeMenu.settings),
        accepting_orders: next,
      });
      const json = await menuApi.updateMenu(activeMenu.id, { settings: mergedSettings });
      const updated = json?.data;
      setActiveMenu({
        ...optimisticMenu,
        ...(serverMenu && typeof serverMenu === "object" ? serverMenu : {}),
        ...(updated && typeof updated === "object" ? updated : {}),
        settings: normalizeMenuSettings({
          ...mergedSettings,
          ...coerceMenuSettings(updated?.settings),
        }),
      });
      pushToast({
        title: next ? t("restaurant.open.enabledTitle") : t("restaurant.open.disabledTitle"),
        message: next ? t("restaurant.open.enabledMsg") : t("restaurant.open.disabledMsg"),
        variant: "success",
        timeoutMs: 2200,
      });
    } catch (err) {
      setActiveMenu(previousMenu);
      pushToast({
        title: t("restaurant.open.toggleFailTitle"),
        message: err?.message || t("dash.home.tryAgain"),
        variant: "danger",
      });
    } finally {
      setBusy(false);
      setPendingOpen(null);
    }
  }

  if (!activeMenu?.id) return null;

  if (compact) {
    return (
      <button
        type="button"
        disabled={busy}
        onClick={() => toggleAcceptingOrders(!isOpen)}
        className={cn(
          "inline-flex h-10 items-center gap-2 rounded-xl border px-3 text-xs font-semibold transition disabled:opacity-60",
          isOpen
            ? "border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
            : "border-amber-200 bg-amber-50 text-amber-900 hover:bg-amber-100",
          className,
        )}
        aria-pressed={isOpen}
      >
        <span className={cn("h-2 w-2 rounded-full", isOpen ? "bg-emerald-500" : "bg-amber-500")} />
        {isOpen ? t("restaurant.open.openLabel") : t("restaurant.open.closedLabel")}
      </button>
    );
  }

  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded-xl border px-3 py-2 transition-colors duration-200",
        isOpen ? "border-emerald-200 bg-emerald-50/80" : "border-amber-200 bg-amber-50/80",
        className,
      )}
    >
      <div className="min-w-0">
        <div className="text-xs font-semibold text-zinc-900">
          {isOpen ? t("restaurant.open.openLabel") : t("restaurant.open.closedLabel")}
        </div>
        <div className="text-[11px] text-zinc-600">{t("restaurant.open.toggleHint")}</div>
      </div>
      <Switch
        checked={isOpen}
        disabled={busy}
        onChange={toggleAcceptingOrders}
        label={t("restaurant.open.toggleAria")}
      />
    </div>
  );
}
