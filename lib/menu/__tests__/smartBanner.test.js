/**
 * Run: node lib/menu/__tests__/smartBanner.test.js
 */

import {
  applyPlaceholders,
  buildPlaceholderContext,
  collectNewItems,
  collectSaleItems,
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

const saleItems = collectSaleItems(items);
assert(saleItems.length === 2, "two items on sale");

const ctx = buildPlaceholderContext(items, 7);
assert(ctx.discount === 50, "max discount is 50% (pizza)");
assert(ctx.itemCount === 2, "itemCount is 2");
assert(ctx.itemName === "بizza", "itemName is highest discount item");
assert(ctx.newItemCount === 2, "two new items within 7 days");
assert(ctx.newItemName === "عصير", "newest item is عصير");

const filled = applyPlaceholders("خصم {discount}% على {itemName}", ctx);
assert(filled === "خصم 50% على بizza", "placeholders fill correctly");

const resolvedDiscount = resolveSmartBanner({
  settings: {
    extras: {
      bannerEnabled: true,
      smartBannerEnabled: true,
      bannerBadge: "خصم {discount}%",
      bannerTitle: "وفر على {itemName}!",
      bannerButtonText: "اطلب",
    },
  },
  flatItems: items,
  locale: "ar",
});
assert(resolvedDiscount.trigger === "discount", "trigger is discount when sales exist");
assert(resolvedDiscount.badge === "خصم 50%", "resolved badge");
assert(resolvedDiscount.title === "وفر على بizza!", "resolved title");
assert(resolvedDiscount.ctaHref === "#product:2", "CTA links to best sale item");

const noSaleItems = items.map((it) => ({ ...it, compareAtPrice: it.price }));
const resolvedNew = resolveSmartBanner({
  settings: {
    extras: {
      bannerEnabled: true,
      smartBannerEnabled: true,
      bannerTitle: "جديد: {newItemName}",
    },
  },
  flatItems: noSaleItems,
  locale: "ar",
});
assert(resolvedNew.trigger === "new_item", "trigger is new_item without sales");
assert(resolvedNew.title.includes("عصير"), "new item name in title");

const resolvedManual = resolveSmartBanner({
  settings: {
    extras: {
      bannerEnabled: true,
      smartBannerEnabled: true,
      bannerTitle: "عرض ثابت {discount}%",
    },
  },
  flatItems: noSaleItems.map((it) => ({ ...it, created_at: daysAgo(30) })),
  locale: "ar",
});
assert(resolvedManual.trigger === "manual", "manual when no sales or new items");
assert(resolvedManual.title === "عرض ثابت", "manual strips unresolved placeholders");

const resolvedOff = resolveSmartBanner({
  settings: { extras: { bannerEnabled: true, smartBannerEnabled: false, bannerTitle: "نص يدوي {discount}" } },
  flatItems: items,
});
assert(resolvedOff.trigger === "manual", "smart off uses manual trigger");
assert(resolvedOff.title === "نص يدوي", "smart disabled strips placeholders from manual text");

assert(stripPlaceholders("hello {discount} world") === "hello world", "stripPlaceholders works");

if (process.exitCode !== 1) {
  console.log("\nAll smartBanner tests passed.");
}
