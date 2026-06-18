import { getSaleDiscountPercent, hasItemSale } from "./itemPricing.js";

const PLACEHOLDER_RE = /\{(discount|itemName|itemCount|newItemName|newItemCount)\}/g;

function readCreatedAt(item) {
  const raw = item?.created_at ?? item?.createdAt;
  if (!raw) return null;
  const d = new Date(raw);
  return Number.isNaN(d.getTime()) ? null : d;
}

function isTruthyFlag(value) {
  return value !== false && value !== "false" && value !== 0 && value !== "0";
}

export function isBannerEnabled(value) {
  return isTruthyFlag(value ?? true);
}

export function isSmartBannerEnabled(extrasOrProps = {}) {
  if (extrasOrProps.smartBannerEnabled !== undefined) {
    return isTruthyFlag(extrasOrProps.smartBannerEnabled);
  }
  if (extrasOrProps.smartEnabled !== undefined) {
    return isTruthyFlag(extrasOrProps.smartEnabled);
  }
  return true;
}

export function collectSaleItems(flatItems = []) {
  return flatItems.filter((item) => hasItemSale(item));
}

export function collectNewItems(flatItems = [], days = 7) {
  const windowMs = Math.max(1, Number(days) || 7) * 24 * 60 * 60 * 1000;
  const cutoff = Date.now() - windowMs;
  return flatItems.filter((item) => {
    const created = readCreatedAt(item);
    return created && created.getTime() >= cutoff;
  });
}

export function buildPlaceholderContext(flatItems = [], newItemDays = 7) {
  const saleItems = collectSaleItems(flatItems);
  const newItems = collectNewItems(flatItems, newItemDays);

  let bestSale = null;
  let maxDiscount = 0;
  for (const item of saleItems) {
    const pct = getSaleDiscountPercent(item);
    if (pct > maxDiscount) {
      maxDiscount = pct;
      bestSale = item;
    }
  }

  let newestItem = null;
  let newestTs = 0;
  for (const item of newItems) {
    const created = readCreatedAt(item);
    if (!created) continue;
    const ts = created.getTime();
    if (ts >= newestTs) {
      newestTs = ts;
      newestItem = item;
    }
  }

  return {
    discount: maxDiscount,
    itemName: bestSale?.name || newestItem?.name || "",
    itemCount: saleItems.length,
    newItemName: newestItem?.name || "",
    newItemCount: newItems.length,
    bestSaleItem: bestSale,
    newestItem,
    saleItems,
    newItems,
  };
}

export function applyPlaceholders(text, ctx) {
  if (!text || typeof text !== "string") return "";
  return text
    .replace(PLACEHOLDER_RE, (_, key) => {
      const val = ctx[key];
      return val !== undefined && val !== null && val !== "" ? String(val) : "";
    })
    .replace(/\s+/g, " ")
    .trim();
}

export function stripPlaceholders(text) {
  if (!text || typeof text !== "string") return "";
  return text
    .replace(/\{[^}]+\}/g, "")
    .replace(/\s+/g, " ")
    .replace(/\s+%/g, "")
    .trim();
}

export function extractBannerConfig({ settings, sectionProps } = {}) {
  if (sectionProps && typeof sectionProps === "object") {
    return {
      enabled: true,
      smartEnabled: isSmartBannerEnabled(sectionProps),
      badge: String(sectionProps.badge || ""),
      title: String(sectionProps.title || ""),
      subtitle: String(sectionProps.subtitle || ""),
      ctaLabel: String(sectionProps.ctaLabel || ""),
      ctaHref: String(sectionProps.ctaHref || "#"),
      emoji: String(sectionProps.emoji || ""),
      newItemDays: Number(sectionProps.newItemDays) || 7,
    };
  }

  const extras = settings?.extras || {};
  return {
    enabled: isBannerEnabled(extras.bannerEnabled),
    smartEnabled: isSmartBannerEnabled(extras),
    badge: String(extras.bannerBadge || ""),
    title: String(extras.bannerTitle || ""),
    subtitle: String(extras.bannerSubtitle || ""),
    ctaLabel: String(extras.bannerButtonText || ""),
    ctaHref: String(extras.bannerCtaHref || "#offers"),
    emoji: String(extras.bannerEmoji || ""),
    newItemDays: Number(extras.smartBannerNewItemDays) || 7,
  };
}

function defaultCopy(locale, key) {
  const isAr = locale !== "en";
  const map = {
    badgeDiscount: isAr ? "خصم {discount}%" : "Save {discount}%",
    titleDiscount: isAr ? "وفر على {itemName}!" : "Save on {itemName}!",
    badgeNew: isAr ? "جديد" : "New",
    titleNew: isAr ? "جرّب {newItemName}" : "Try {newItemName}",
    cta: isAr ? "اطلب الآن" : "Order now",
  };
  return map[key] || "";
}

function resolveCtaHref({ config, trigger, ctx }) {
  if (config.ctaHref && config.ctaHref !== "#" && trigger === "manual") {
    return config.ctaHref;
  }
  if (trigger === "discount" && ctx.bestSaleItem?.id) {
    return `#product:${ctx.bestSaleItem.id}`;
  }
  if (trigger === "new_item" && ctx.newestItem?.id) {
    return `#product:${ctx.newestItem.id}`;
  }
  return config.ctaHref || "#offers";
}

/**
 * @param {object} params
 * @param {object} [params.settings]
 * @param {object} [params.sectionProps]
 * @param {object[]} [params.flatItems]
 * @param {string} [params.locale]
 * @param {number} [params.newItemDays]
 */
export function resolveSmartBanner(params = {}) {
  const { settings, sectionProps, flatItems = [], locale = "ar" } = params;
  const config = extractBannerConfig({ settings, sectionProps });
  const newItemDays = params.newItemDays ?? config.newItemDays;
  const ctx = buildPlaceholderContext(flatItems, newItemDays);

  if (!config.enabled) {
    return { visible: false, trigger: "disabled" };
  }

  let trigger = "manual";
  if (config.smartEnabled) {
    if (ctx.saleItems.length > 0) trigger = "discount";
    else if (ctx.newItems.length > 0) trigger = "new_item";
  }

  const useSmartCopy = config.smartEnabled && trigger !== "manual";

  const badgeTemplate =
    config.badge ||
    (trigger === "new_item" ? defaultCopy(locale, "badgeNew") : defaultCopy(locale, "badgeDiscount"));
  const titleTemplate =
    config.title ||
    (trigger === "new_item" ? defaultCopy(locale, "titleNew") : defaultCopy(locale, "titleDiscount"));

  const badge = useSmartCopy ? applyPlaceholders(badgeTemplate, ctx) : stripPlaceholders(badgeTemplate);
  const title = useSmartCopy ? applyPlaceholders(titleTemplate, ctx) : stripPlaceholders(titleTemplate);
  const subtitle = useSmartCopy
    ? applyPlaceholders(config.subtitle, ctx)
    : stripPlaceholders(config.subtitle);

  const highlightItem =
    trigger === "discount" ? ctx.bestSaleItem : trigger === "new_item" ? ctx.newestItem : null;
  const imageUrl = highlightItem?.imageUrl ?? highlightItem?.image ?? null;

  return {
    visible: true,
    badge,
    title,
    subtitle,
    ctaLabel: config.ctaLabel || defaultCopy(locale, "cta"),
    ctaHref: resolveCtaHref({ config, trigger, ctx }),
    emoji: config.emoji,
    imageUrl,
    trigger,
    highlightItemId: highlightItem?.id ?? null,
    smartEnabled: config.smartEnabled,
  };
}
