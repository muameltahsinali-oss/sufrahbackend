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
  toastKeyForBackendStatus,
} from "../../lib/orders/guestStatus";

const ORDER_UPDATE_EVENTS = [
  "App\\Events\\OrderStatusUpdated",
  "OrderStatusUpdated",
  "order.status_updated",
  "order.updated",
  "OrderUpdated",
];

const POLL_INTERVAL_MS = 10_000;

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
  }, [orderId, menuId]);

  const applyStatusUpdate = useCallback(
    (raw) => {
      if (!raw) return;
      const rawNormalized = normalizeOrderStatus(raw);
      const mapped = mapBackendToGuestStatus(rawNormalized, lastGuestStatusRef.current || "sent");
      setLastCheckedAt(Date.now());

      const rawChanged = rawNormalized !== lastRawStatusRef.current;
      const mappedChanged = mapped !== lastGuestStatusRef.current;
      if (!rawChanged && !mappedChanged) return;

      lastRawStatusRef.current = rawNormalized;
      lastGuestStatusRef.current = mapped;
      setRawStatus(rawNormalized);
      setStatus(mapped);
      setOrderStatus?.(rawNormalized);

      if (showToast && !skipNextToastRef.current) {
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
      applyStatusUpdate(pickStatus(res));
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
  }, [applyStatusUpdate, menuId, orderId, t]);

  const trackingEnabled = Boolean(orderId) && sheetOpen !== false;
  const pollingEnabled =
    trackingEnabled && !isTerminalGuestStatus(lastGuestStatusRef.current);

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
    }, POLL_INTERVAL_MS);

    return () => window.clearInterval(pollId);
  }, [orderId, trackingEnabled, pollingEnabled, fetchOnce]);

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
        const nextRaw = pickOrderStatus(data?.order) || pickOrderStatus(data);
        if (nextRaw) {
          applyStatusUpdate(nextRaw);
          return;
        }
        fetchOnce();
      };

      for (const eventName of ORDER_UPDATE_EVENTS) {
        channel.bind(eventName, handleEvent);
      }
    } catch (err) {
      console.error("Guest order Pusher connect failed:", err);
    }

    return () => {
      if (channel) {
        channel.unbind_all();
        pusher?.unsubscribe(`public-orders.${orderId}`);
      }
      pusher?.disconnect();
    };
  }, [orderId, pollingEnabled, applyStatusUpdate, fetchOnce]);

  return {
    status,
    rawStatus,
    loading,
    error,
    lastCheckedAt,
    refresh: fetchOnce,
  };
}
