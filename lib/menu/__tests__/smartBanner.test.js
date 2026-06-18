/**
 * Run: node lib/menu/__tests__/smartBanner.test.js
 */

import {
  buildAutoBannerCopy,
  buildPlaceholderContext,
  collectSaleItems,
  readCustomOverride,
  resolveSmartBanner,
  stripPlaceholders,
} from "../smartBanner.js";

function assert(cond, msg) {
  if (!cond) {
    console.error(`✗ ${msg}`);
    process.exitCode = 1;
  } else {
    console.log(`✓ ${msg}`);
  }
}

const now = Date.now();
const daysAgo = (n) => new Date(now - n * 24 * 60 * 60 * 1000).toISOString();

const items = [
  { id: "1", name: "برجر", price: 8000, compareAtPrice: 10000, created_at: daysAgo(30) },
  { id: "2", name: "بizza", price: 5000, compareAtPrice: 10000, created_at: daysAgo(30) },
  { id: "3", name: "سلطة", price: 6000, compareAtPrice: 6000, created_at: daysAgo(2) },
  { id: "4", name: "عصير", price: 3000, created_at: daysAgo(1) },
];

assert(collectSaleItems(items).length === 2, "two items on sale");

const ctx = buildPlaceholderContext(items, 7);
const autoDiscount = buildAutoBannerCopy(ctx, "discount", "ar");
assert(autoDiscount.badge === "عروض خاصة", "auto badge for multiple sales");
assert(autoDiscount.title.includes("2"), "auto title mentions sale count");
assert(autoDiscount.subtitle.includes("بizza"), "auto subtitle features top item");

const resolvedDiscount = resolveSmartBanner({
  settings: {
    extras: {
      bannerEnabled: true,
      smartBannerEnabled: true,
      bannerButtonText: "اطلب",
    },
  },
  flatItems: items,
  locale: "ar",
});
assert(resolvedDiscount.trigger === "discount", "trigger is discount when sales exist");
assert(resolvedDiscount.badge === "عروض خاصة", "auto badge without owner input");
assert(resolvedDiscount.title.includes("2"), "auto title without placeholders");
assert(resolvedDiscount.ctaHref === "#product:2", "CTA links to best sale item");

const resolvedCustom = resolveSmartBanner({
  settings: {
    extras: {
      bannerEnabled: true,
      smartBannerEnabled: true,
      bannerTitle: "عرض العائلة",
    },
  },
  flatItems: items,
  locale: "ar",
});
assert(resolvedCustom.title === "عرض العائلة", "plain custom title overrides auto");

const resolvedLegacy = resolveSmartBanner({
  settings: {
    extras: {
      bannerEnabled: true,
      smartBannerEnabled: true,
      bannerTitle: "وفر {discount}%",
    },
  },
  flatItems: items,
  locale: "ar",
});
assert(resolvedLegacy.title.includes("2"), "legacy placeholder templates ignored in favor of auto");

const noSaleItems = items.map((it) => ({ ...it, compareAtPrice: it.price }));
const resolvedNew = resolveSmartBanner({
  settings: { extras: { bannerEnabled: true, smartBannerEnabled: true } },
  flatItems: noSaleItems,
  locale: "ar",
});
assert(resolvedNew.trigger === "new_item", "trigger is new_item without sales");
assert(resolvedNew.title.includes("عصير"), "auto new-item title");

const resolvedManual = resolveSmartBanner({
  settings: { extras: { bannerEnabled: true, smartBannerEnabled: true } },
  flatItems: noSaleItems.map((it) => ({ ...it, created_at: daysAgo(30) })),
  locale: "ar",
});
assert(resolvedManual.trigger === "manual", "manual when no sales or new items");
assert(resolvedManual.title.includes("قائمتنا"), "friendly static fallback");

const resolvedOff = resolveSmartBanner({
  settings: {
    extras: { bannerEnabled: true, smartBannerEnabled: false, bannerTitle: "نص ثابت للمطعم" },
  },
  flatItems: items,
});
assert(resolvedOff.trigger === "manual", "smart off uses manual trigger");
assert(resolvedOff.title === "نص ثابت للمطعم", "manual mode uses owner text");

assert(readCustomOverride("  مرحبا  ") === "مرحبا", "readCustomOverride trims");
assert(readCustomOverride("خصم {discount}%") === "", "legacy templates are not custom overrides");
assert(stripPlaceholders("hello {discount} world") === "hello world", "stripPlaceholders works");

if (process.exitCode !== 1) {
  console.log("\nAll smartBanner tests passed.");
}
