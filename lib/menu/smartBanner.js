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

/** @deprecated internal — kept for legacy menu settings that still contain {placeholders} */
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

function isLegacyTemplate(text) {
  return /\{[^}]+\}/.test(String(text || ""));
}

/** Plain-text owner override — ignores old {placeholder} templates when smart mode is on. */
export function readCustomOverride(text) {
  const raw = String(text || "").trim();
  if (!raw || isLegacyTemplate(raw)) return "";
  return raw;
}

export function buildAutoBannerCopy(ctx, trigger, locale = "ar") {
  const isAr = locale !== "en";

  if (trigger === "discount") {
    const name = ctx.bestSaleItem?.name || "";
    const pct = ctx.discount;
    if (ctx.itemCount > 1) {
      return {
        badge: isAr ? "عروض خاصة" : "Special offers",
        title: isAr
          ? `خصم حتى ${pct}% على ${ctx.itemCount} أصناف`
          : `Up to ${pct}% off on ${ctx.itemCount} items`,
        subtitle: name ? (isAr ? `أبرز العرض: ${name}` : `Featured: ${name}`) : "",
      };
    }
    return {
      badge: isAr ? `خصم ${pct}%` : `${pct}% off`,
      title: isAr ? `وفر على ${name}!` : `Save on ${name}!`,
      subtitle: "",
    };
  }

  if (trigger === "new_item") {
    const name = ctx.newestItem?.name || "";
    if (ctx.newItemCount > 1) {
      return {
        badge: isAr ? "جديد" : "New",
        title: isAr ? `${ctx.newItemCount} أصناف جديدة — جرّب ${name}` : `${ctx.newItemCount} new items — try ${name}`,
        subtitle: "",
      };
    }
    return {
      badge: isAr ? "جديد" : "New",
      title: isAr ? `جديد: ${name}` : `New: ${name}`,
      subtitle: "",
    };
  }

  return null;
}

function staticFallbackCopy(locale = "ar") {
  const isAr = locale !== "en";
  return {
    badge: isAr ? "مرحباً بك" : "Welcome",
    title: isAr ? "اكتشف قائمتنا واطلب الآن" : "Browse our menu and order now",
    subtitle: "",
    cta: isAr ? "اطلب الآن" : "Order now",
  };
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

function resolveCtaHref({ config, trigger, ctx }) {
  if (trigger === "discount" && ctx.bestSaleItem?.id) {
    return `#product:${ctx.bestSaleItem.id}`;
  }
  if (trigger === "new_item" && ctx.newestItem?.id) {
    return `#product:${ctx.newestItem.id}`;
  }
  if (config.ctaHref && config.ctaHref !== "#") {
    return config.ctaHref;
  }
  return "#offers";
}

function mergeField(autoValue, customRaw, legacyFallback = "") {
  const custom = readCustomOverride(customRaw);
  if (custom) return custom;
  if (autoValue) return autoValue;
  return stripPlaceholders(legacyFallback);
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
  const fallback = staticFallbackCopy(locale);

  if (!config.enabled) {
    return { visible: false, trigger: "disabled" };
  }

  let trigger = "manual";
  if (config.smartEnabled) {
    if (ctx.saleItems.length > 0) trigger = "discount";
    else if (ctx.newItems.length > 0) trigger = "new_item";
  }

  const auto =
    config.smartEnabled && trigger !== "manual"
      ? buildAutoBannerCopy(ctx, trigger, locale)
      : null;

  const badge = config.smartEnabled
    ? mergeField(auto?.badge, config.badge, fallback.badge)
    : mergeField("", config.badge, fallback.badge);
  const title = config.smartEnabled
    ? mergeField(auto?.title, config.title, fallback.title)
    : mergeField("", config.title, fallback.title);
  const subtitle = config.smartEnabled
    ? mergeField(auto?.subtitle, config.subtitle, fallback.subtitle)
    : mergeField("", config.subtitle, fallback.subtitle);

  const highlightItem =
    trigger === "discount" ? ctx.bestSaleItem : trigger === "new_item" ? ctx.newestItem : null;
  const imageUrl = highlightItem?.imageUrl ?? highlightItem?.image ?? null;

  return {
    visible: true,
    badge,
    title,
    subtitle,
    ctaLabel: readCustomOverride(config.ctaLabel) || fallback.cta,
    ctaHref: resolveCtaHref({ config, trigger, ctx }),
    emoji: config.emoji,
    imageUrl,
    trigger,
    highlightItemId: highlightItem?.id ?? null,
    smartEnabled: config.smartEnabled,
  };
}
