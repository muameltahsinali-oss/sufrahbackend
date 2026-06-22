import { menuApi } from "../../features/menu/menu.api";
import { resolveAssetUrl } from "../../lib/api/assetUrl";
import { readMallLastOrderPointer } from "../../lib/mall/mallLastOrder";

export function resolveMallAsset(input) {
  return resolveAssetUrl(input);
}

export function getMenuBrandAssets(menu) {
  const settings = menu?.settings && typeof menu.settings === "object" ? menu.settings : {};
  const logo = menu?.logo || settings.logo || settings.logo_url || null;
  const cover = menu?.cover_image || menu?.cover || settings.cover || settings.cover_image || null;
  return {
    logo: logo ? resolveAssetUrl(logo) : "",
    cover: cover ? resolveAssetUrl(cover) : "",
  };
}

export function logMallEvent(mallSlug, eventType, payload = {}) {
  if (!mallSlug || !eventType) return;
  menuApi.postMallEvent(mallSlug, { event_type: eventType, payload }).catch(() => {});
}

/**
 * @param {object} menu
 * @param {(key: string) => string} [t]
 */
export function operatingStatusLabel(menu, t) {
  const tr = (key, fallback) => (typeof t === "function" ? t(key) : fallback);
  const status = menu?.operating_status?.status || menu?.operating_status;

  if (status === "open_now" || menu?.is_currently_open) {
    return { text: tr("mall.public.openNow", "مفتوح الآن"), tone: "open" };
  }
  if (status === "closing_soon") {
    return { text: tr("mall.public.closingSoon", "يغلق قريباً"), tone: "soon" };
  }
  if (status === "closed") {
    return { text: tr("mall.public.closedNow", "مغلق"), tone: "closed" };
  }

  const raw = menu?.operating_status_text;
  if (raw === "Open now" || raw === "Open Now") {
    return { text: tr("mall.public.openNow", "مفتوح الآن"), tone: "open" };
  }
  if (raw === "Closed today") {
    return { text: tr("menu.closed.today", "مغلق اليوم"), tone: "closed" };
  }
  if (raw === "Orders paused") {
    return { text: tr("menu.closed.ordersOff", "المطعم لا يستقبل طلبات حالياً"), tone: "closed" };
  }

  if (raw) {
    const tone =
      menu?.operating_status === "open_now" || menu?.is_currently_open
        ? "open"
        : menu?.operating_status === "closing_soon"
          ? "soon"
          : "closed";
    return { text: raw, tone };
  }

  return null;
}

export function getLastMallOrderTracking() {
  const pointer = readMallLastOrderPointer();
  return pointer?.trackingId || null;
}
