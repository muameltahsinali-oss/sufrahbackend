"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { menuApi } from "../../features/menu/menu.api";
import { useToastStore } from "../ui/toastStore";
import { useI18n } from "../../lib/i18n/useI18n";
import { normalizeOrderStatus } from "../../lib/orders/normalizeOrder";

/**
 * Map backend order statuses to the guest UX timeline
 * (sent → accepted → preparing → ready → done).
 */
const STATUS_MAP = new Map([
  ["submitted", "sent"],
  ["payment_pending", "sent"],
  ["pending", "sent"],
  ["sent", "sent"],
  ["new", "sent"],
  ["received", "sent"],
  ["queued", "sent"],
  ["paid", "accepted"],
  ["accepted", "accepted"],
  ["approved", "accepted"],
  ["confirmed", "accepted"],
  ["preparing", "preparing"],
  ["in_progress", "preparing"],
  ["cooking", "preparing"],
  ["ready", "ready"],
  ["awaiting_pickup", "ready"],
  ["out_for_delivery", "ready"],
  ["completed", "done"],
  ["done", "done"],
  ["delivered", "done"],
  ["enjoy", "done"],
  ["closed", "done"],
  ["cancelled", "cancelled"],
  ["canceled", "cancelled"],
  ["rejected", "cancelled"],
  ["failed", "cancelled"],
]);

const TOAST_KEY_BY_RAW = {
  submitted: "sent",
  payment_pending: "payment_pending",
  paid: "paid",
  preparing: "preparing",
  ready: "ready",
  out_for_delivery: "out_for_delivery",
  completed: "done",
  cancelled: "cancelled",
};

const TERMINAL_STATUSES = new Set(["done", "cancelled"]);

function normalizeStatus(raw, fallback) {
  if (!raw) return fallback || "sent";
  const key = normalizeOrderStatus(raw);
  if (STATUS_MAP.has(key)) return STATUS_MAP.get(key);
  return fallback || "sent";
}

function pickStatus(payload) {
  if (!payload || typeof payload !== "object") return null;
  const candidates = [
    payload.status,
    payload.data?.status,
    payload.order?.status,
    payload.data?.order?.status,
  ];
  for (const c of candidates) {
    if (c) return String(c);
  }
  return null;
}

function toastKeyForRaw(rawStatus) {
  const key = normalizeOrderStatus(rawStatus);
  return TOAST_KEY_BY_RAW[key] || normalizeStatus(key, "sent");
}

const POLL_INTERVAL_MS = 10_000;

/**
 * Live tracker for a single guest order. Polls only while `sheetOpen`
 * is true (or once on mount when an order id is available). Pushes a
 * toast on every status transition and persists the latest known
 * status back through the optional `setOrderStatus` setter.
 */
export function useOrderTracker({ menuId, orderId, initialStatus, setOrderStatus, sheetOpen }) {
  const { t } = useI18n();
  const pushToast = useToastStore((s) => s.push);
  const [status, setStatus] = useState(() => normalizeStatus(initialStatus, "sent"));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [lastCheckedAt, setLastCheckedAt] = useState(0);
  const lastStatusRef = useRef(status);
  const lastRawStatusRef = useRef(normalizeOrderStatus(initialStatus));
  const initialFetchedRef = useRef(false);

  useEffect(() => {
    const next = normalizeStatus(initialStatus, status);
    if (next !== lastStatusRef.current) {
      lastStatusRef.current = next;
      setStatus(next);
    }
    lastRawStatusRef.current = normalizeOrderStatus(initialStatus);
  }, [initialStatus]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    initialFetchedRef.current = false;
  }, [orderId, menuId]);

  const fetchOnce = useCallback(async () => {
    if (!orderId) return;
    setLoading(true);
    setError("");
    try {
      const res = await menuApi.getPublicOrder(orderId, menuId);
      const raw = pickStatus(res);
      const rawNormalized = raw ? normalizeOrderStatus(raw) : lastRawStatusRef.current;
      const mapped = normalizeStatus(raw, lastStatusRef.current || "sent");
      setLastCheckedAt(Date.now());

      const rawChanged = rawNormalized !== lastRawStatusRef.current;
      const mappedChanged = mapped !== lastStatusRef.current;

      if (rawChanged || mappedChanged) {
        lastRawStatusRef.current = rawNormalized;
        lastStatusRef.current = mapped;
        setStatus(mapped);
        setOrderStatus?.(mapped);
        const toastKey = toastKeyForRaw(rawNormalized);
        pushToast({
          title: t(`order.toast.${toastKey}`),
          variant: mapped === "cancelled" ? "danger" : "success",
        });
      }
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
  }, [menuId, orderId, pushToast, setOrderStatus, t]);

  useEffect(() => {
    if (!orderId) return undefined;
    if (!initialFetchedRef.current) {
      initialFetchedRef.current = true;
      fetchOnce();
    }
    if (!sheetOpen) return undefined;
    if (TERMINAL_STATUSES.has(lastStatusRef.current)) return undefined;
    const id = window.setInterval(() => {
      if (TERMINAL_STATUSES.has(lastStatusRef.current)) {
        window.clearInterval(id);
        return;
      }
      fetchOnce();
    }, POLL_INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [orderId, sheetOpen, fetchOnce]);

  return {
    status,
    loading,
    error,
    lastCheckedAt,
    refresh: fetchOnce,
  };
}
