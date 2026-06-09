import { menuApi } from "../../features/menu/menu.api";

export function logMallEvent(mallSlug, eventType, payload = {}) {
  if (!mallSlug || !eventType) return;
  menuApi.postMallEvent(mallSlug, { event_type: eventType, payload }).catch(() => {});
}

export function operatingStatusLabel(menu) {
  if (menu?.operating_status_text) {
    const status = menu?.operating_status || (menu?.is_currently_open ? "open_now" : "closed");
    if (status === "open_now" || menu?.is_currently_open) return { text: menu.operating_status_text, tone: "open" };
    if (status === "closing_soon") return { text: menu.operating_status_text, tone: "soon" };
    return { text: menu.operating_status_text, tone: "closed" };
  }

  const status = menu?.operating_status?.status || menu?.operating_status;
  if (status === "open_now") return { text: "مفتوح الآن", tone: "open" };
  if (status === "closing_soon") return { text: menu?.operating_status?.label || "يغلق قريباً", tone: "soon" };
  if (status === "closed") return { text: menu?.operating_status?.label || "مغلق", tone: "closed" };
  return null;
}

export function getLastMallOrderTracking() {
  if (typeof window === "undefined") return null;
  try {
    for (let i = 0; i < window.localStorage.length; i++) {
      const key = window.localStorage.key(i);
      if (!key?.startsWith("safrah_last_order_")) continue;
      const parsed = JSON.parse(window.localStorage.getItem(key) || "null");
      if (parsed?.tracking_id) return String(parsed.tracking_id);
    }
  } catch {
    return null;
  }
  return null;
}
