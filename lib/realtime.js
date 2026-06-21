import Pusher from "pusher-js";
import { menuApi } from "../features/menu/menu.api";
import { getToken } from "./auth";
import { normalizeOrders } from "./orders/normalizeOrder";
import { useRealtimeStore } from "../store/realtimeStore";

const ORDER_UPDATE_EVENTS = [
  "order.updated",
  "OrderUpdated",
  "order.status_updated",
  "OrderStatusUpdated",
];

const DEFAULT_POLL_MS = 5000;
const HIDDEN_TAB_POLL_MS = 12000;
const LIVE_WATCHDOG_MS = 60000;
const EVENT_SYNC_DEBOUNCE_MS = 350;
const MAX_RECONNECT_MS = 30000;

function getPollInterval() {
  if (typeof document !== "undefined" && document.visibilityState === "hidden") {
    return HIDDEN_TAB_POLL_MS;
  }
  return DEFAULT_POLL_MS;
}

function toEpochMs(value) {
  const ts = new Date(value || 0).getTime();
  return Number.isFinite(ts) ? ts : 0;
}

function mergeOrders(existing, incoming) {
  const map = new Map(existing.map((order) => [String(order.id), order]));
  for (const order of incoming) {
    map.set(String(order.id), order);
  }
  return Array.from(map.values());
}

function diffOrders(previous, next) {
  const prevMap = new Map(previous.map((order) => [String(order.id), order]));
  const newOrders = [];
  const changedIds = [];

  for (const order of next) {
    const id = String(order.id);
    const prev = prevMap.get(id);
    if (!prev) {
      newOrders.push(order);
      changedIds.push(id);
      continue;
    }

    const prevSig = `${prev.status}|${prev.updated_at || prev.created_at || ""}|${prev.total}`;
    const nextSig = `${order.status}|${order.updated_at || order.created_at || ""}|${order.total}`;
    if (prevSig !== nextSig) {
      changedIds.push(id);
    }
  }

  return { newOrders, changedIds };
}

export function createOrdersRealtime({
  menuId,
  onOrders,
  onNewOrders,
  onError,
}) {
  let destroyed = false;
  let pusher = null;
  let channel = null;
  let pollTimer = 0;
  let reconnectTimer = 0;
  let watchdogTimer = 0;
  let syncTimer = 0;
  let requestInFlight = null;
  let requestController = null;
  let reconnectAttempt = 0;
  let liveSignalAt = Date.now();
  let lastSyncIso = "";
  let ordersCache = [];

  const store = useRealtimeStore.getState();
  store.reset(menuId);

  function setConnectionState(next, patch = {}) {
    useRealtimeStore.getState().setConnectionState(next, patch);
  }

  function markLiveSignal() {
    liveSignalAt = Date.now();
    useRealtimeStore.getState().markEvent(liveSignalAt);
  }

  function markSync(nowMs = Date.now()) {
    useRealtimeStore.getState().markSync(nowMs);
  }

  function clearTimer(id) {
    if (id) window.clearTimeout(id);
    return 0;
  }

  function stopPolling() {
    pollTimer = clearTimer(pollTimer);
  }

  function stopReconnectTimer() {
    reconnectTimer = clearTimer(reconnectTimer);
  }

  function stopWatchdog() {
    watchdogTimer = clearTimer(watchdogTimer);
  }

  function stopSyncTimer() {
    syncTimer = clearTimer(syncTimer);
  }

  function disconnectPusher() {
    if (channel) {
      channel.unbind_all();
      if (pusher) pusher.unsubscribe(channel.name);
      channel = null;
    }
    if (pusher) {
      pusher.connection.unbind_all();
      pusher.disconnect();
      pusher = null;
    }
  }

  function schedulePolling() {
    stopPolling();
    if (destroyed) return;
    pollTimer = window.setTimeout(async () => {
      await fetchOrders({ incremental: true, silent: true });
      schedulePolling();
    }, getPollInterval());
  }

  function startWatchdog() {
    stopWatchdog();
    if (destroyed) return;
    watchdogTimer = window.setTimeout(() => {
      const state = useRealtimeStore.getState().connectionState;
      if (state === "live" && Date.now() - liveSignalAt > LIVE_WATCHDOG_MS) {
        enterFallback("timeout");
      }
      startWatchdog();
    }, 15000);
  }

  async function fetchOrders({ incremental = true, silent = false } = {}) {
    if (destroyed) return null;
    if (requestInFlight) return requestInFlight;

    const since = incremental && lastSyncIso ? lastSyncIso : "";
    requestController?.abort?.();
    requestController = new AbortController();
    requestInFlight = menuApi.getOrders(menuId, {
      ...(since ? { since } : {}),
      signal: requestController.signal,
    });

    try {
      const json = await requestInFlight;
      const incoming = normalizeOrders(Array.isArray(json?.data) ? json.data : []);
      const previous = ordersCache;
      const next = incremental ? mergeOrders(previous, incoming) : incoming;
      const { newOrders, changedIds } = diffOrders(previous, next);

      ordersCache = next;

      const latestMs = next.reduce((max, order) => {
        const stamp = toEpochMs(order.updated_at || order.created_at);
        return stamp > max ? stamp : max;
      }, 0);

      if (latestMs > 0) {
        lastSyncIso = new Date(latestMs).toISOString();
        markSync(latestMs);
      } else {
        markSync();
      }

      onOrders?.(next, { incremental, changedIds, newOrders, silent });
      if (incremental && newOrders.length > 0) {
        onNewOrders?.(newOrders);
      }

      return next;
    } catch (error) {
      if (error?.name === "AbortError") {
        return null;
      }
      onError?.(error);
      if (useRealtimeStore.getState().connectionState === "live") {
        enterFallback("poll_error");
      }
      return null;
    } finally {
      requestController = null;
      requestInFlight = null;
    }
  }

  function scheduleIncrementalSync() {
    if (destroyed || syncTimer) return;
    syncTimer = window.setTimeout(() => {
      syncTimer = 0;
      void fetchOrders({ incremental: true, silent: true });
    }, EVENT_SYNC_DEBOUNCE_MS);
  }

  function scheduleReconnect() {
    stopReconnectTimer();
    if (destroyed) return;
    const delay = Math.min(1000 * 2 ** reconnectAttempt, MAX_RECONNECT_MS);
    reconnectAttempt += 1;
    setConnectionState("reconnecting");
    reconnectTimer = window.setTimeout(() => {
      connectPusher();
    }, delay);
  }

  function enterFallback(reason) {
    if (destroyed) return;
    disconnectPusher();
    setConnectionState("fallback", { fallbackReason: reason });
    schedulePolling();
    scheduleReconnect();
  }

  function connectPusher() {
    stopReconnectTimer();
    if (destroyed) return;

    const key = process.env.NEXT_PUBLIC_PUSHER_KEY;
    const cluster = process.env.NEXT_PUBLIC_PUSHER_CLUSTER;
    const apiBase = (process.env.NEXT_PUBLIC_API_BASE_URL || process.env.NEXT_PUBLIC_API_BASE || "").replace(/\/$/, "");
    const token = getToken();

    if (!key || !cluster || !apiBase || !token) {
      enterFallback("missing_config");
      return;
    }

    disconnectPusher();
    setConnectionState(reconnectAttempt > 0 ? "reconnecting" : "connecting");

    pusher = new Pusher(key, {
      cluster,
      channelAuthorization: {
        endpoint: `${apiBase}/broadcasting/auth`,
        transport: "ajax",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
      },
    });

    pusher.connection.bind("connected", () => {
      markLiveSignal();
    });
    pusher.connection.bind("error", () => {
      enterFallback("connection_error");
    });
    pusher.connection.bind("disconnected", () => {
      enterFallback("disconnected");
    });
    pusher.connection.bind("unavailable", () => {
      enterFallback("unavailable");
    });

    channel = pusher.subscribe(`private-orders.${menuId}`);
    channel.bind("pusher:subscription_succeeded", () => {
      reconnectAttempt = 0;
      markLiveSignal();
      stopPolling();
      setConnectionState("live", { fallbackReason: "" });
      void fetchOrders({ incremental: true, silent: true });
    });
    channel.bind("pusher:subscription_error", () => {
      enterFallback("subscription_error");
    });
    channel.bind("order.created", () => {
      markLiveSignal();
      scheduleIncrementalSync();
    });
    for (const eventName of ORDER_UPDATE_EVENTS) {
      channel.bind(eventName, () => {
        markLiveSignal();
        scheduleIncrementalSync();
      });
    }
  }

  function handleVisibilityChange() {
    const state = useRealtimeStore.getState().connectionState;
    if (state === "fallback" || state === "reconnecting") {
      schedulePolling();
    }
  }

  if (typeof document !== "undefined") {
    document.addEventListener("visibilitychange", handleVisibilityChange);
  }

  void fetchOrders({ incremental: false });
  connectPusher();
  startWatchdog();

  return {
    refetch: () => fetchOrders({ incremental: false }),
    stop() {
      destroyed = true;
      stopPolling();
      stopReconnectTimer();
      stopWatchdog();
      stopSyncTimer();
      disconnectPusher();
      requestController?.abort?.();
      requestController = null;
      requestInFlight = null;
      if (typeof document !== "undefined") {
        document.removeEventListener("visibilitychange", handleVisibilityChange);
      }
    },
  };
}

