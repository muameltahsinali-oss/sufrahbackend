const MALL_LAST_ORDER_KEY = "safrah:mallLastOrder";

/**
 * @param {{ trackingId: string, menuSlug: string, mallSlug: string, menuId?: string | number }} payload
 */
export function writeMallLastOrderPointer(payload) {
  if (typeof window === "undefined") return;
  if (!payload?.trackingId || !payload?.menuSlug) return;
  try {
    window.localStorage.setItem(
      MALL_LAST_ORDER_KEY,
      JSON.stringify({
        trackingId: String(payload.trackingId),
        menuSlug: String(payload.menuSlug),
        mallSlug: String(payload.mallSlug || ""),
        menuId: payload.menuId != null ? String(payload.menuId) : "",
        placedAt: Date.now(),
      }),
    );
  } catch {
    /* ignore */
  }
}

/** @returns {{ trackingId: string, menuSlug: string, mallSlug: string, menuId?: string, placedAt?: number } | null} */
export function readMallLastOrderPointer() {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(MALL_LAST_ORDER_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.trackingId || !parsed?.menuSlug) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function buildMallOrderTrackingHref({ trackingId, menuSlug, mallSlug }) {
  if (!trackingId || !menuSlug) return null;
  const params = new URLSearchParams();
  if (mallSlug) params.set("mall", mallSlug);
  params.set("track", String(trackingId));
  return `/${encodeURIComponent(menuSlug)}?${params.toString()}`;
}
