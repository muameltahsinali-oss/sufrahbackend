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
import { orderMatchesSearch } from "../../../lib/orders/formatOrderMeta";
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
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const [showSoundBanner, setShowSoundBanner] = useState(true);
  const audioUnlocked = useRef(false);
  const busyIdRef = useRef(null);
  const realtimeRef = useRef(null);
  const ordersRef = useRef([]);

  useEffect(() => {
    busyIdRef.current = busyId;
  }, [busyId]);

  useEffect(() => {
    ordersRef.current = orders;
  }, [orders]);

  const applyOrders = useCallback((next) => {
    setOrders(normalizeOrders(next));
  }, []);

  const addHighlights = useCallback((ids, timeoutMs = 5000) => {
    if (!ids?.length) return;
    setHighlightIds((prev) => {
      const next = new Set(prev);
      for (const id of ids) next.add(id);
      return next;
    });
    window.setTimeout(() => {
      setHighlightIds((prev) => {
        const next = new Set(prev);
        for (const id of ids) next.delete(id);
        return next;
      });
    }, timeoutMs);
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
      onOrders: (nextOrders, meta = {}) => {
        const previous = ordersRef.current;
        applyOrders(nextOrders);
        setLoading(false);
        setError("");

        const changedIds = Array.isArray(meta.changedIds) ? meta.changedIds : [];
        const newOrderIds = new Set((meta.newOrders ?? []).map((o) => o.id));
        const statusChangedIds = changedIds.filter((id) => {
          if (newOrderIds.has(id)) return false;
          const prev = previous.find((o) => String(o.id) === String(id));
          const next = nextOrders.find((o) => String(o.id) === String(id));
          return prev && next && prev.status !== next.status;
        });

        if (statusChangedIds.length) {
          addHighlights(statusChangedIds, 4000);
          const external = statusChangedIds.filter((id) => String(busyIdRef.current) !== String(id));
          if (external.length) {
            const first = nextOrders.find((o) => String(o.id) === String(external[0]));
            if (first) {
              pushToast({
                title: t("orders.statusChangedToast"),
                message: `#${first.id} · ${t(`order.status.${first.status}`)}`,
                variant: "success",
                timeoutMs: 2200,
              });
            }
          }
        }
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
        addHighlights(newOrders.map((o) => o.id));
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
  }, [activeMenu?.id, addHighlights, applyOrders, pushToast, t]);

  useEffect(() => {
    setSelectedOrder((cur) => {
      if (!cur?.id) return cur;
      const fresh = orders.find((o) => o.id === cur.id);
      return fresh ?? cur;
    });
  }, [orders]);

  const searchedOrders = useMemo(
    () => orders.filter((o) => orderMatchesSearch(o, searchQuery)),
    [orders, searchQuery],
  );

  const sortedOrders = useMemo(
    () => sortOrders(searchedOrders, menuSettings, filterId),
    [searchedOrders, menuSettings, filterId],
  );

  const filterCounts = useMemo(() => {
    const base = searchedOrders;
    const counts = { all: base.length };
    for (const tab of FILTER_TABS) {
      if (tab.id === "all") continue;
      counts[tab.id] = base.filter((o) => orderMatchesFilter(o, tab.id, menuSettings)).length;
    }
    return counts;
  }, [searchedOrders, menuSettings]);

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
        ? visibleOrders.filter(
            (o) =>
              !isInboxOrder(o, menuSettings) &&
              !orderMatchesFilter(o, "done", menuSettings) &&
              !orderMatchesFilter(o, "cancelled", menuSettings),
          )
        : visibleOrders,
    [visibleOrders, filterId, menuSettings],
  );

  const hasOrders = orders.length > 0;
  const hasVisibleOrders = visibleOrders.length > 0;
  const showBlockingError = Boolean(error) && !hasOrders;
  const showInlineError = Boolean(error) && hasOrders;
  const showInitialLoading = loading && !hasOrders && !error;

  const emptyMessageKey = useMemo(() => {
    if (searchQuery.trim()) return "orders.empty.search";
    if (filterId === "all" && !hasOrders) return "orders.empty.all";
    return `orders.empty.${filterId}`;
  }, [filterId, hasOrders, searchQuery]);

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
    setShowSoundBanner(false);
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
    activeMenu,
    formatPrice,
    orders,
    loading,
    error,
    busyId,
    highlightIds,
    filterId,
    setFilterId,
    searchQuery,
    setSearchQuery,
    filterCounts,
    inboxOrders,
    activeOrders,
    visibleOrders,
    hasVisibleOrders,
    emptyMessageKey,
    selectedOrder,
    setSelectedOrder,
    confirm,
    setConfirm,
    fetchOrders,
    requestStatusChange,
    setStatus,
    unlockAudio,
    showSoundBanner,
    hasOrders,
    showBlockingError,
    showInlineError,
    showInitialLoading,
  };
}
