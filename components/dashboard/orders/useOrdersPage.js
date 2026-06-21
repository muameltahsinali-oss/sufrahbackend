"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useMenuContext } from "../../../store/menuContext";
import { useToastStore } from "../../../components/ui/toastStore";
import { menuApi } from "../../../features/menu/menu.api";
import { useI18n } from "../../../lib/i18n/useI18n";
import { formatMenuCurrency } from "../../../lib/currencyFormat";
import { normalizeMenuSettings } from "../../../lib/menuSettings";
import { createOrdersRealtime } from "../../../lib/realtime";
import { isAuthenticated } from "../../../lib/auth";
import { normalizeOrders } from "../../../lib/orders/normalizeOrder";
import {
  FILTER_TABS,
  isInboxOrder,
  orderMatchesFilter,
  requiresConfirm,
  sortOrders,
} from "../../../lib/orders/workflow";

function playOrderBeep() {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.connect(g);
    g.connect(ctx.destination);
    o.frequency.value = 880;
    g.gain.value = 0.07;
    o.start();
    window.setTimeout(() => {
      try {
        o.stop();
        ctx.close();
      } catch {
        /* ignore */
      }
    }, 140);
  } catch {
    /* ignore */
  }
}

export function useOrdersPage() {
  const router = useRouter();
  const { t, locale } = useI18n();
  const pushToast = useToastStore((s) => s.push);
  const hydrated = useMenuContext((s) => s.hydrated);
  const activeMenu = useMenuContext((s) => s.activeMenu);
  const hydrate = useMenuContext((s) => s.hydrate);

  const menuSettings = useMemo(
    () =>
      normalizeMenuSettings(
        activeMenu?.settings && typeof activeMenu.settings === "object" ? activeMenu.settings : {},
      ),
    [activeMenu?.settings],
  );

  const currency = menuSettings.currency;

  const formatPrice = useCallback(
    (value) => formatMenuCurrency(value, currency, locale === "ar" ? "ar" : "en"),
    [currency, locale],
  );

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    if (hydrated && !activeMenu) router.replace("/dashboard");
  }, [hydrated, activeMenu, router]);

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);
  const [highlightIds, setHighlightIds] = useState(() => new Set());
  const [filterId, setFilterId] = useState("all");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const audioUnlocked = useRef(false);
  const realtimeRef = useRef(null);

  const applyOrders = useCallback((next) => {
    setOrders(normalizeOrders(next));
  }, []);

  const fetchOrders = useCallback(async () => {
    if (!isAuthenticated()) return;
    setError("");
    setLoading(true);
    try {
      const mid = activeMenu?.id;
      if (!mid) throw new Error(t("common.selectMenuFirst"));
      const next = await realtimeRef.current?.refetch?.();
      if (next) {
        applyOrders(next);
        return;
      }
      const json = await menuApi.getOrders(mid);
      applyOrders(json?.data ?? []);
    } catch (e) {
      setError(e?.message || t("orders.err.load"));
    } finally {
      setLoading(false);
    }
  }, [activeMenu?.id, applyOrders, t]);

  useEffect(() => {
    if (!isAuthenticated()) return;
    const mid = activeMenu?.id;
    if (!mid) return;

    setLoading(true);
    setError("");
    realtimeRef.current?.stop?.();
    realtimeRef.current = createOrdersRealtime({
      menuId: mid,
      onOrders: (nextOrders) => {
        applyOrders(nextOrders);
        setLoading(false);
        setError("");
      },
      onNewOrders: (newOrders) => {
        if (!newOrders.length) return;
        if (audioUnlocked.current) playOrderBeep();
        const latest = newOrders[0];
        pushToast({
          title: t("orders.newToast"),
          message: `${latest?.customer_name || t("orders.customerFallback")} · #${latest?.id}`,
          variant: "success",
          timeoutMs: 2200,
        });
        setHighlightIds((prev) => {
          const next = new Set(prev);
          for (const order of newOrders) next.add(order.id);
          return next;
        });
        window.setTimeout(() => {
          setHighlightIds((prev) => {
            const next = new Set(prev);
            for (const order of newOrders) next.delete(order.id);
            return next;
          });
        }, 5000);
      },
      onError: (e) => {
        setLoading(false);
        setError((prev) => prev || e?.message || t("orders.err.load"));
      },
    });

    return () => {
      realtimeRef.current?.stop?.();
      realtimeRef.current = null;
    };
  }, [activeMenu?.id, applyOrders, pushToast, t]);

  useEffect(() => {
    setSelectedOrder((cur) => {
      if (!cur?.id) return cur;
      const fresh = orders.find((o) => o.id === cur.id);
      return fresh ?? cur;
    });
  }, [orders]);

  const sortedOrders = useMemo(() => sortOrders(orders, menuSettings), [orders, menuSettings]);

  const filterCounts = useMemo(() => {
    const counts = { all: orders.length };
    for (const tab of FILTER_TABS) {
      if (tab.id === "all") continue;
      counts[tab.id] = orders.filter((o) => orderMatchesFilter(o, tab.id, menuSettings)).length;
    }
    return counts;
  }, [orders, menuSettings]);

  const visibleOrders = useMemo(
    () => sortedOrders.filter((o) => orderMatchesFilter(o, filterId, menuSettings)),
    [sortedOrders, filterId, menuSettings],
  );

  const inboxOrders = useMemo(
    () =>
      filterId === "all"
        ? visibleOrders.filter((o) => isInboxOrder(o, menuSettings))
        : [],
    [visibleOrders, filterId, menuSettings],
  );

  const activeOrders = useMemo(
    () =>
      filterId === "all"
        ? visibleOrders.filter((o) => !isInboxOrder(o, menuSettings) && orderMatchesFilter(o, "done", menuSettings) === false)
        : visibleOrders,
    [visibleOrders, filterId, menuSettings],
  );

  const hasOrders = orders.length > 0;
  const showBlockingError = Boolean(error) && !hasOrders;
  const showInlineError = Boolean(error) && hasOrders;
  const showInitialLoading = loading && !hasOrders && !error;

  async function setStatus(orderId, nextStatus) {
    setError("");
    const prev = orders;
    setBusyId(orderId);
    setOrders((cur) =>
      cur.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o)),
    );

    try {
      const mid = activeMenu?.id;
      if (!mid) throw new Error(t("common.selectMenuFirst"));
      await menuApi.updateOrderStatus(mid, orderId, { status: nextStatus });
      await realtimeRef.current?.refetch?.();
    } catch (e) {
      setOrders(prev);
      setError(e?.message || t("orders.err.status"));
    } finally {
      setBusyId(null);
      setConfirm(null);
    }
  }

  function requestStatusChange(orderId, nextStatus) {
    if (requiresConfirm(nextStatus)) {
      const order = orders.find((o) => o.id === orderId);
      setConfirm({ orderId, nextStatus, order });
      return;
    }
    void setStatus(orderId, nextStatus);
  }

  function unlockAudio() {
    audioUnlocked.current = true;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) {
        const ctx = new Ctx();
        ctx.resume().catch(() => {});
        ctx.close().catch(() => {});
      }
    } catch {
      /* ignore */
    }
  }

  return {
    t,
    locale,
    menuSettings,
    formatPrice,
    orders,
    loading,
    error,
    busyId,
    highlightIds,
    filterId,
    setFilterId,
    filterCounts,
    inboxOrders,
    activeOrders,
    visibleOrders,
    selectedOrder,
    setSelectedOrder,
    confirm,
    setConfirm,
    fetchOrders,
    requestStatusChange,
    setStatus,
    unlockAudio,
    hasOrders,
    showBlockingError,
    showInlineError,
    showInitialLoading,
  };
}
