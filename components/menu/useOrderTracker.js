"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Pusher from "pusher-js";
import { menuApi } from "../../features/menu/menu.api";
import { useToastStore } from "../ui/toastStore";
import { useI18n } from "../../lib/i18n/useI18n";
import { normalizeOrderStatus } from "../../lib/orders/normalizeOrder";
import {
  isTerminalGuestStatus,
  mapBackendToGuestStatus,
  pickOrderStatus,
  pickOrderStatusHistory,
  toastKeyForBackendStatus,
} from "../../lib/orders/guestStatus";

const GUEST_ORDER_EVENT = "order.status_updated";
const POLL_INTERVAL_ACTIVE_MS = 5_000;
const POLL_INTERVAL_BG_MS = 10_000;

async function fetchPublicOrder(orderId, menuId) {
  try {
    return await menuApi.getPublicTrackingOrder(orderId);
  } catch (err) {
    const status = err?.status;
    if (status === 404 || status === 405) {
      return menuApi.getPublicOrder(orderId, menuId);
    }
    throw err;
  }
}

function pickUpdatedAt(payload) {
  if (!payload || typeof payload !== "object") return null;
  const candidates = [
    payload.updated_at,
    payload.data?.updated_at,
    payload.order?.updated_at,
    payload.data?.order?.updated_at,
  ];
  for (const candidate of candidates) {
    if (candidate) return String(candidate);
  }
  return null;
}

/**
 * Live tracker for a single guest order. Subscribes to Pusher when available,
 * polls while the order is active, and keeps cashier statuses in sync with
 * guest notifications.
 */
export function useOrderTracker({
  menuId,
  orderId,
  initialStatus,
  setOrderStatus,
  sheetOpen,
  showToast = true,
}) {
  const { t } = useI18n();
  const pushToast = useToastStore((s) => s.push);
  const [status, setStatus] = useState(() => mapBackendToGuestStatus(initialStatus, "sent"));
  const [rawStatus, setRawStatus] = useState(() => normalizeOrderStatus(initialStatus));
  const [statusHistory, setStatusHistory] = useState([]);
  const [updatedAt, setUpdatedAt] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [lastCheckedAt, setLastCheckedAt] = useState(0);
  const lastGuestStatusRef = useRef(status);
  const lastRawStatusRef = useRef(rawStatus);
  const initialFetchedRef = useRef(false);
  const skipNextToastRef = useRef(true);

  useEffect(() => {
    const nextGuest = mapBackendToGuestStatus(initialStatus, lastGuestStatusRef.current || "sent");
    const nextRaw = normalizeOrderStatus(initialStatus);
    lastGuestStatusRef.current = nextGuest;
    lastRawStatusRef.current = nextRaw;
    setStatus(nextGuest);
    setRawStatus(nextRaw);
  }, [initialStatus]);

  useEffect(() => {
    initialFetchedRef.current = false;
    skipNextToastRef.current = true;
    setStatusHistory([]);
    setUpdatedAt(null);
  }, [orderId, menuId]);

  const applyOrderPayload = useCallback(
    (payload) => {
      const raw = pickOrderStatus(payload);
      if (!raw) return;
      const rawNormalized = normalizeOrderStatus(raw);
      const mapped = mapBackendToGuestStatus(rawNormalized, lastGuestStatusRef.current || "sent");
      const history = pickOrderStatusHistory(payload);
      const nextUpdatedAt = pickUpdatedAt(payload);
      setLastCheckedAt(Date.now());

      const rawChanged = rawNormalized !== lastRawStatusRef.current;
      const mappedChanged = mapped !== lastGuestStatusRef.current;
      if (!rawChanged && !mappedChanged && history.length === 0) return;

      lastRawStatusRef.current = rawNormalized;
      lastGuestStatusRef.current = mapped;
      setRawStatus(rawNormalized);
      setStatus(mapped);
      if (history.length > 0) setStatusHistory(history);
      if (nextUpdatedAt) setUpdatedAt(nextUpdatedAt);
      setOrderStatus?.(rawNormalized);

      if (showToast && !skipNextToastRef.current && rawChanged) {
        const toastKey = toastKeyForBackendStatus(rawNormalized);
        pushToast({
          title: t(`order.toast.${toastKey}`),
          variant: mapped === "cancelled" ? "danger" : "success",
        });
      }
      skipNextToastRef.current = false;
    },
    [pushToast, setOrderStatus, showToast, t],
  );

  const fetchOnce = useCallback(async () => {
    if (!orderId) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetchPublicOrder(orderId, menuId);
      applyOrderPayload(res);
    } catch (err) {
      const raw = String(err?.message || "").trim();
      const looksMissingRoute =
        /could not be found|route .*not found|404/i.test(raw) || err?.status === 404;
      setError(
        looksMissingRoute ? t("notifications.orderLookupFail") : raw || t("notifications.fetchFail"),
      );
    } finally {
      setLoading(false);
    }
  }, [applyOrderPayload, menuId, orderId, t]);

  const trackingEnabled = Boolean(orderId) && sheetOpen !== false;
  const pollingEnabled =
    trackingEnabled && !isTerminalGuestStatus(lastGuestStatusRef.current);
  const pollIntervalMs = sheetOpen === true ? POLL_INTERVAL_ACTIVE_MS : POLL_INTERVAL_BG_MS;

  useEffect(() => {
    if (!orderId || !trackingEnabled) return undefined;

    if (!initialFetchedRef.current) {
      initialFetchedRef.current = true;
      fetchOnce();
    }

    if (!pollingEnabled) return undefined;

    const pollId = window.setInterval(() => {
      if (isTerminalGuestStatus(lastGuestStatusRef.current)) {
        window.clearInterval(pollId);
        return;
      }
      fetchOnce();
    }, pollIntervalMs);

    return () => window.clearInterval(pollId);
  }, [orderId, trackingEnabled, pollingEnabled, fetchOnce, pollIntervalMs]);

  useEffect(() => {
    if (!orderId || !pollingEnabled) return undefined;

    const key = process.env.NEXT_PUBLIC_PUSHER_KEY;
    const cluster = process.env.NEXT_PUBLIC_PUSHER_CLUSTER;
    if (!key || !cluster) return undefined;

    let pusher = null;
    let channel = null;

    try {
      pusher = new Pusher(key, { cluster });
      channel = pusher.subscribe(`public-orders.${orderId}`);

      const handleEvent = (data) => {
        if (data && typeof data === "object") {
          applyOrderPayload(data.order ? data : { ...data, status: data.status });
          return;
        }
        fetchOnce();
      };

      channel.bind(GUEST_ORDER_EVENT, handleEvent);
      channel.bind("OrderStatusUpdated", handleEvent);
    } catch (err) {
      console.error("Guest order Pusher connect failed:", err);
    }

    return () => {
      if (channel) {
        channel.unbind(GUEST_ORDER_EVENT);
        pusher?.unsubscribe(`public-orders.${orderId}`);
      }
      pusher?.disconnect();
    };
  }, [orderId, pollingEnabled, applyOrderPayload, fetchOnce]);

  return {
    status,
    rawStatus,
    statusHistory,
    updatedAt,
    loading,
    error,
    lastCheckedAt,
    refresh: fetchOnce,
  };
}
