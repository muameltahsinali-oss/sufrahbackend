import { normalizeOrderStatus } from "./normalizeOrder";
import { isDeliveryFulfillment } from "./formatOrderMeta";

/** Guest-facing timeline steps (aligned with cashier workflow). */
export const GUEST_TIMELINE = [
  "sent",
  "payment_pending",
  "accepted",
  "preparing",
  "ready",
  "delivering",
  "done",
];

const BACKEND_TO_GUEST = new Map([
  ["submitted", "sent"],
  ["payment_pending", "payment_pending"],
  ["pending", "sent"],
  ["new", "sent"],
  ["received", "sent"],
  ["queued", "sent"],
  ["paid", "accepted"],
  ["approved", "accepted"],
  ["confirmed", "accepted"],
  ["preparing", "preparing"],
  ["in_progress", "preparing"],
  ["cooking", "preparing"],
  ["ready", "ready"],
  ["awaiting_pickup", "ready"],
  ["out_for_delivery", "delivering"],
  ["completed", "done"],
  ["delivered", "done"],
  ["closed", "done"],
  ["cancelled", "cancelled"],
  ["canceled", "cancelled"],
  ["rejected", "cancelled"],
  ["failed", "cancelled"],
  // Persisted guest keys (do not pass through normalizeOrderStatus first)
  ["sent", "sent"],
  ["payment_pending", "payment_pending"],
  ["accepted", "accepted"],
  ["delivering", "delivering"],
  ["done", "done"],
]);

export const GUEST_TERMINAL_STATUSES = new Set(["done", "cancelled"]);

export const GUEST_NOTIFICATION_EMOJI = {
  sent: "📝",
  payment_pending: "💳",
  accepted: "👍",
  preparing: "🍳",
  ready: "🛍️",
  delivering: "🚗",
  done: "🎉",
  cancelled: "❌",
};

export const GUEST_NOTIFICATION_BG_CLASS = {
  sent: "bg-blue-400/10 text-blue-500",
  payment_pending: "bg-violet-400/10 text-violet-500",
  accepted: "bg-indigo-400/10 text-indigo-500",
  preparing: "bg-amber-400/10 text-amber-500",
  ready: "bg-teal-400/10 text-teal-500",
  delivering: "bg-sky-400/10 text-sky-500",
  done: "bg-emerald-400/10 text-emerald-500",
  cancelled: "bg-red-400/10 text-red-500",
};

const TOAST_KEY_BY_BACKEND = {
  submitted: "sent",
  payment_pending: "payment_pending",
  paid: "paid",
  preparing: "preparing",
  ready: "ready",
  out_for_delivery: "out_for_delivery",
  completed: "done",
  cancelled: "cancelled",
};

const NOTIFICATION_TIME_OFFSET_MINUTES = {
  sent: 0,
  payment_pending: 1,
  accepted: 2,
  preparing: 5,
  ready: 15,
  delivering: 20,
  done: 25,
  cancelled: 1,
};

export function mapBackendToGuestStatus(raw, fallback = "sent") {
  if (!raw) return fallback;
  const trimmed = String(raw).toLowerCase().trim();
  if (BACKEND_TO_GUEST.has(trimmed)) return BACKEND_TO_GUEST.get(trimmed);
  const normalized = normalizeOrderStatus(trimmed);
  if (BACKEND_TO_GUEST.has(normalized)) return BACKEND_TO_GUEST.get(normalized);
  return fallback;
}

export function toastKeyForBackendStatus(raw) {
  const normalized = normalizeOrderStatus(raw);
  return TOAST_KEY_BY_BACKEND[normalized] || mapBackendToGuestStatus(normalized, "sent");
}

export function isTerminalGuestStatus(guestStatus) {
  return GUEST_TERMINAL_STATUSES.has(guestStatus);
}

export function buildActiveGuestStatuses(currentGuestStatus) {
  const status = mapBackendToGuestStatus(currentGuestStatus, currentGuestStatus || "sent");
  if (status === "cancelled") return ["cancelled", "sent"];
  const idx = GUEST_TIMELINE.indexOf(status);
  if (idx === -1) return [status];
  return GUEST_TIMELINE.slice(0, idx + 1).reverse();
}

export function guestTimelineIndex(guestStatus) {
  const status = mapBackendToGuestStatus(guestStatus, guestStatus || "sent");
  const idx = GUEST_TIMELINE.indexOf(status);
  return idx === -1 ? 0 : idx;
}

export function formatGuestNotificationTime(placedAt, guestStatus, realAt) {
  if (realAt) {
    const realDate = new Date(realAt);
    if (!Number.isNaN(realDate.getTime())) {
      return realDate.toLocaleTimeString("ar-EG", { hour: "2-digit", minute: "2-digit" });
    }
  }
  if (!placedAt) return "الآن";
  const baseDate = new Date(placedAt);
  if (Number.isNaN(baseDate.getTime())) return "الآن";
  const offset = NOTIFICATION_TIME_OFFSET_MINUTES[guestStatus] ?? 0;
  const statusTime = new Date(baseDate.getTime() + offset * 60 * 1000);
  const finalTime = statusTime.getTime() > Date.now() ? new Date() : statusTime;
  return finalTime.toLocaleTimeString("ar-EG", { hour: "2-digit", minute: "2-digit" });
}

export function pickOrderStatusHistory(payload) {
  if (!payload || typeof payload !== "object") return [];
  const candidates = [
    payload.status_history,
    payload.data?.status_history,
    payload.order?.status_history,
    payload.data?.order?.status_history,
  ];
  for (const candidate of candidates) {
    if (!Array.isArray(candidate)) continue;
    return candidate
      .map((entry) => {
        if (!entry || typeof entry !== "object") return null;
        const status = entry.status ? String(entry.status) : "";
        const at = entry.at || entry.updated_at || entry.created_at || null;
        if (!status) return null;
        return { status, at };
      })
      .filter(Boolean);
  }
  return [];
}

export function buildGuestNotificationsFromHistory({ statusHistory, placedAt, t }) {
  if (!Array.isArray(statusHistory) || statusHistory.length === 0) return null;
  const seen = new Set();
  const items = [];
  for (const entry of statusHistory) {
    const guestStatus = mapBackendToGuestStatus(entry.status, "");
    if (!guestStatus || seen.has(guestStatus)) continue;
    seen.add(guestStatus);
    const toastKey = guestStatus === "delivering" ? "out_for_delivery" : guestStatus;
    items.push({
      id: guestStatus,
      title: t(`order.status.${guestStatus}`),
      message: t(`order.toast.${toastKey}`),
      emoji: GUEST_NOTIFICATION_EMOJI[guestStatus] || "🔔",
      time: formatGuestNotificationTime(placedAt, guestStatus, entry.at),
      guestStatus,
    });
  }
  return items.length > 0 ? items.reverse() : null;
}

const MALL_TRACKING_PICKUP = [
  { id: "received", label: "تم استلام الطلب" },
  { id: "preparing", label: "جاري التحضير" },
  { id: "ready", label: "جاهز للاستلام" },
  { id: "completed", label: "تم الاستلام" },
];

const MALL_TRACKING_DELIVERY = [
  { id: "received", label: "تم استلام الطلب" },
  { id: "preparing", label: "جاري التحضير" },
  { id: "ready", label: "جاهز للتسليم" },
  { id: "delivering", label: "في الطريق" },
  { id: "completed", label: "تم التسليم" },
];

export function getMallTrackingProgress(order) {
  const status = normalizeOrderStatus(order?.status);
  const delivery = isDeliveryFulfillment(order?.fulfillment_type);
  const steps = delivery ? MALL_TRACKING_DELIVERY : MALL_TRACKING_PICKUP;

  if (status === "cancelled") {
    return { steps, activeIndex: -1, isCancelled: true, isTerminal: true };
  }

  let activeIndex = 0;
  if (["submitted", "payment_pending", "paid"].includes(status)) {
    activeIndex = 0;
  } else if (status === "preparing") {
    activeIndex = 1;
  } else if (status === "ready") {
    activeIndex = 2;
  } else if (status === "out_for_delivery") {
    activeIndex = delivery ? 3 : 2;
  } else if (status === "completed") {
    activeIndex = steps.length - 1;
  }

  return {
    steps,
    activeIndex,
    isCancelled: false,
    isTerminal: status === "completed" || status === "cancelled",
  };
}

export function pickOrderStatus(payload) {
  if (!payload || typeof payload !== "object") return null;
  const candidates = [
    payload.status,
    payload.data?.status,
    payload.order?.status,
    payload.data?.order?.status,
  ];
  for (const candidate of candidates) {
    if (candidate) return String(candidate);
  }
  return null;
}
