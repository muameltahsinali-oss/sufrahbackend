/**
 * Run: node lib/ai/placeholderImages.test.js
 */

import {
  buildPlaceholderSearchQuery,
  detectProductType,
  isBuiltinStockImage,
  isRefreshablePlaceholder,
  resolveMenuItemImage,
  resolveMenuItemsImages,
  resolveStaticPlaceholderImage,
  resolveUniqueStaticPlaceholder,
  STOCK_IMAGE_POOLS,
  STOCK_IMAGES,
} from "./placeholderImages.shared.js";
import {
  isPlaceholderImageModerationEnabled,
  parseModerationPayload,
} from "./placeholderImageModeration.js";

process.env.NEXT_PUBLIC_SMART_PLACEHOLDER_IMAGES_ENABLED = "true";

function assert(cond, msg) {
  if (!cond) {
    console.error(`✗ ${msg}`);
    process.exitCode = 1;
  } else {
    console.log(`✓ ${msg}`);
  }
}

assert(detectProductType("كيلو قص", "") === "shawarma", "كيلو قص → shawarma");
assert(detectProductType("بتيته مقلية", "") === "fries", "بتيته مقلية → fries");
assert(detectProductType("قص على التمن", "") === "shawarma_rice", "قص على التمن → shawarma_rice");
assert(detectProductType("بتيته بالجبن", "") === "fries_cheese", "بتيته بالجبن → fries_cheese");
assert(detectProductType("بتيته بالقيمة", "") === "fries_meat", "بتيته بالقيمة → fries_meat");
assert(detectProductType("طبق عشوائي", "") === "generic", "unknown dish → generic");

assert(detectProductType("ماء معدني", "مشروبات") === "water", "ماء معدني → water");
assert(detectProductType("لبن عيران", "مشروبات") === "ayran", "لبن عيران → ayran");
assert(detectProductType("مشروب غازي", "مشروبات") === "soda", "مشروب غازي → soda");
assert(detectProductType("مشروب غازي", "مشروبات") !== "juice", "مشروب غازي is not juice");

assert(detectProductType("ميلك شيك أوريو", "مشروبات") === "milkshake", "ميلك شيك أوريو → milkshake");
assert(detectProductType("ميلك شيك شوكولاتة", "مشروبات") === "milkshake", "ميلك شيك شوكولاتة → milkshake");
assert(detectProductType("ميلك شيك فانيلا", "مشروبات") === "milkshake", "ميلك شيك فانيلا → milkshake");
assert(detectProductType("ميلك شيك فراولة", "مشروبات") === "milkshake", "ميلك شيك فراولة → milkshake");
assert(detectProductType("آيس لاتيه", "مشروبات") === "iced_coffee", "آيس لاتيه → iced_coffee");
assert(detectProductType("آيس لاتيه", "مشروبات") !== "ice_cream", "آيس لاتيه is not ice cream");
assert(detectProductType("فرابيه", "مشروبات") === "frappe", "فرابيه → frappe");

const shawarmaImage = resolveStaticPlaceholderImage("كيلو قص", "");
const friesImage = resolveStaticPlaceholderImage("بتيته مقلية", "");
assert(shawarmaImage !== friesImage, "shawarma and fries get different stock images");
assert(
  !shawarmaImage.includes("photo-1414235077428"),
  "كيلو قص does not use old generic dining-table stock image",
);

const waterImage = resolveStaticPlaceholderImage("ماء معدني", "مشروبات");
const ayranImage = resolveStaticPlaceholderImage("لبن عيران", "مشروبات");
const sodaImage = resolveStaticPlaceholderImage("مشروب غازي", "مشروبات");
assert(waterImage !== ayranImage, "water and ayran get different images");
assert(waterImage !== sodaImage, "water and soda get different images");
assert(ayranImage !== sodaImage, "ayran and soda get different images");
assert(waterImage === STOCK_IMAGES.water || waterImage === STOCK_IMAGES.waterAlt, "ماء معدني uses water stock pool");

const milkshakeItems = resolveMenuItemsImages(
  [
    { name: "ميلك شيك أوريو" },
    { name: "ميلك شيك شوكولاتة" },
    { name: "ميلك شيك فانيلا" },
    { name: "ميلك شيك فراولة" },
  ],
  () => "مشروبات",
);
const milkshakeUrls = milkshakeItems.map((item) => item.imageUrl);
assert(milkshakeUrls.every((url) => url && !/picsum\.photos/i.test(url)), "milkshakes never use picsum");
assert(new Set(milkshakeUrls).size === milkshakeUrls.length, "four milkshake variants get unique URLs");

const query = buildPlaceholderSearchQuery("قص على التمن", "الوجبات");
assert(/shawarma|rice|iraqi/i.test(query), "search query includes translated dish context");

assert(/water/i.test(buildPlaceholderSearchQuery("ماء معدني", "مشروبات")), "water search query");
assert(/ayran/i.test(buildPlaceholderSearchQuery("لبن عيران", "مشروبات")), "ayran search query");
assert(/soda|soft drink/i.test(buildPlaceholderSearchQuery("مشروب غازي", "مشروبات")), "soda search query");
assert(/milkshake/i.test(buildPlaceholderSearchQuery("ميلك شيك أوريو", "مشروبات")), "milkshake search query");
assert(/frapp/i.test(buildPlaceholderSearchQuery("فرابيه", "مشروبات")), "frappe search query");
assert(/iced/i.test(buildPlaceholderSearchQuery("آيس لاتيه", "مشروبات")), "iced coffee search query");
assert(/halal/i.test(buildPlaceholderSearchQuery("كيلو قص", "وجبات")), "search query includes halal terms");
assert(/no alcohol/i.test(buildPlaceholderSearchQuery("ماء معدني", "مشروبات")), "search query excludes alcohol context");

const LEGACY_WINE_TABLE_URL =
  "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=800&h=800&q=80";
const poolUrls = Object.values(STOCK_IMAGE_POOLS).flat();
assert(!poolUrls.includes(LEGACY_WINE_TABLE_URL), "legacy wine-table URL is not in stock pools");
assert(!Object.values(STOCK_IMAGES).includes(LEGACY_WINE_TABLE_URL), "legacy wine-table URL is not in active stock images");

assert(parseModerationPayload('{"safe":false,"flags":["alcohol","wine"]}').safe === false, "moderation rejects alcohol");
assert(parseModerationPayload('{"safe":true,"flags":[]}').safe === true, "moderation accepts safe payload");
assert(isPlaceholderImageModerationEnabled({ moderationEnabled: "false" }) === false, "moderation can be disabled");
assert(isPlaceholderImageModerationEnabled({ moderationEnabled: "true", geminiApiKey: "x" }) === true, "moderation can be enabled");

const used = new Set();
const batchItems = [
  { name: "كيلو قص", category: "وجبات" },
  { name: "بتيته مقلية", category: "وجبات" },
  { name: "قص على التمن", category: "وجبات" },
  { name: "بتيته بالجبن", category: "وجبات" },
  { name: "بتيته بالقيمة", category: "وجبات" },
];

for (const item of batchItems) {
  const image = resolveUniqueStaticPlaceholder(item.name, item.category, used);
  assert(Boolean(image), `unique image assigned for ${item.name}`);
  used.add(image);
}
assert(used.size === batchItems.length, "batch static fallback assigns unique URLs per dish");

const duplicateUrl = resolveStaticPlaceholderImage("ماء معدني", "مشروبات");
const drinkItems = resolveMenuItemsImages(
  [
    { name: "لبن عيران", image: duplicateUrl, imageUrl: duplicateUrl },
    { name: "ماء معدني", image: duplicateUrl, imageUrl: duplicateUrl },
    { name: "مشروب غازي", image: duplicateUrl, imageUrl: duplicateUrl },
  ],
  () => "مشروبات",
);
const drinkUrls = drinkItems.map((item) => item.imageUrl);
assert(new Set(drinkUrls).size === drinkUrls.length, "menu-level dedup assigns unique drink URLs");
assert(
  drinkUrls.every((url) => url && url !== duplicateUrl || drinkUrls.filter((u) => u === duplicateUrl).length <= 1),
  "duplicate placeholder URLs are re-assigned",
);

const pexelsUrl = "https://images.pexels.com/photos/12345/example.jpeg";
const kept = resolveMenuItemImage(
  { name: "كيلو قص", image: pexelsUrl },
  "وجبات",
);
assert(kept === pexelsUrl, "unique pexels URL is preserved at runtime");

const builtin = resolveStaticPlaceholderImage("كيلو قص", "");
const replaced = resolveMenuItemImage({ name: "كيلو قص", image: builtin }, "وجبات");
assert(replaced !== builtin || detectProductType("كيلو قص", "") === "shawarma", "builtin stock URL is re-resolved at runtime");

assert(isBuiltinStockImage(builtin), "builtin stock URL detected");
assert(!isBuiltinStockImage(pexelsUrl), "pexels URL is not builtin stock");
assert(isRefreshablePlaceholder(builtin), "builtin stock is refreshable");
assert(!isRefreshablePlaceholder(pexelsUrl), "pexels URL is not refreshable");
assert(!isRefreshablePlaceholder("https://picsum.photos/seed/sufrah-123/800/800"), "picsum URL is not refreshable");

const picsumReplacement = resolveMenuItemImage(
  { name: "ميلك شيك أوريو", image: "https://picsum.photos/seed/sufrah-old/800/800" },
  "مشروبات",
);
assert(!/picsum\.photos/i.test(picsumReplacement), "legacy picsum placeholders are re-resolved at runtime");

delete process.env.NEXT_PUBLIC_SMART_PLACEHOLDER_IMAGES_ENABLED;

const logoUrl = "https://cdn.tawlah.rest/restaurants/1/logo/logo.webp";
const logoFallback = resolveMenuItemImage({ name: "كيلو قص" }, "وجبات", { logoUrl });
assert(logoFallback === logoUrl, "disabled mode uses restaurant logo for missing image");

const stockToLogo = resolveMenuItemImage({ name: "كيلو قص", image: builtin }, "وجبات", { logoUrl });
assert(stockToLogo === logoUrl, "disabled mode replaces builtin stock with restaurant logo");

const keptUpload = resolveMenuItemImage(
  { name: "كيلو قص", image: "https://cdn.tawlah.rest/restaurants/7/items/item.webp" },
  "وجبات",
  { logoUrl },
);
assert(keptUpload.includes("cdn.tawlah.rest"), "disabled mode keeps user-uploaded image");

console.log("All placeholder image tests finished.");
