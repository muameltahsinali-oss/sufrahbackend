/**
 * Verified image URLs (HTTP 200 tested). Each pool entry should be a unique URL.
 * halal-reviewed 2026-06 — no alcohol, wine, pork, or bar scenes in active stock pools.
 * Avoid adding new Unsplash IDs without verifying — many return 404.
 */
export const STOCK_IMAGES = {
  juiceGlass:
    "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=800&h=800&q=80",
  juiceOrange:
    "https://images.unsplash.com/photo-1600271886742-f049cd451bba?auto=format&fit=crop&w=800&h=800&q=80",
  juiceLemonMint:
    "https://images.unsplash.com/photo-1622597467836-f3285f2131b8?auto=format&fit=crop&w=800&h=800&q=80",
  juicePineapple:
    "https://images.unsplash.com/photo-1546173159-315724a31696?auto=format&fit=crop&w=800&h=800&q=80",
  juiceWatermelon:
    "https://images.unsplash.com/photo-1622485483826-f0a9b0b7b7c1?auto=format&fit=crop&w=800&h=800&q=80",
  juiceStrawberry:
    "https://images.unsplash.com/photo-1505252585461-04db1eb84625?auto=format&fit=crop&w=800&h=800&q=80",
  juiceMango:
    "https://images.unsplash.com/photo-1603569283847-aa2954fdf36c?auto=format&fit=crop&w=800&h=800&q=80",
  smoothieBanana:
    "https://images.unsplash.com/photo-1553531006-2f59f4fe5f10?auto=format&fit=crop&w=800&h=800&q=80",
  iceCreamCup:
    "https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=800&h=800&q=80",
  iceCreamCone:
    "https://images.unsplash.com/photo-1497034825429-c343d7c6a68d?auto=format&fit=crop&w=800&h=800&q=80",
  iceCreamScoop:
    "https://images.unsplash.com/photo-1567203568364-787a228d7d22?auto=format&fit=crop&w=800&h=800&q=80",
  fruitPlate:
    "https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=800&h=800&q=80",
  burger:
    "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&h=800&q=80",
  pizza:
    "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&h=800&q=80",
  grill:
    "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&h=800&q=80",
  coffee:
    "https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&w=800&h=800&q=80",
  cola:
    "https://images.unsplash.com/photo-1581636625402-29b2a704ef13?auto=format&fit=crop&w=800&h=800&q=80",
  water:
    "https://images.unsplash.com/photo-1548839140-29a7498991ef?auto=format&fit=crop&w=800&h=800&q=80",
  waterAlt:
    "https://images.unsplash.com/photo-1564966811688-44a44a4a7f14?auto=format&fit=crop&w=800&h=800&q=80",
  ayran:
    "https://images.unsplash.com/photo-1571212515413-c97187264694?auto=format&fit=crop&w=800&h=800&q=80",
  ayranAlt:
    "https://images.unsplash.com/photo-1572490122747-596264954699?auto=format&fit=crop&w=800&h=800&q=80",
  soda:
    "https://images.unsplash.com/photo-1629203851122-3726ecdf080e?auto=format&fit=crop&w=800&h=800&q=80",
  sodaAlt:
    "https://images.unsplash.com/photo-1581092160562-40aa08e78818?auto=format&fit=crop&w=800&h=800&q=80",
  tea:
    "https://images.unsplash.com/photo-1564890369478-c89ca6d9cde9?auto=format&fit=crop&w=800&h=800&q=80",
  teaAlt:
    "https://images.unsplash.com/photo-1556678131-958686a46717?auto=format&fit=crop&w=800&h=800&q=80",
  dessert:
    "https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=800&h=800&q=80",
  salad:
    "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=800&h=800&q=80",
  pasta:
    "https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?auto=format&fit=crop&w=800&h=800&q=80",
  rice:
    "https://images.unsplash.com/photo-1585937421612-44a0cdc44c28?auto=format&fit=crop&w=800&h=800&q=80",
  riceBiryani:
    "https://images.unsplash.com/photo-1516684669380-681648c1a3f4?auto=format&fit=crop&w=800&h=800&q=80",
  fries:
    "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=800&h=800&q=80",
  friesAlt:
    "https://images.unsplash.com/photo-1576101252880-25af92649b4c?auto=format&fit=crop&w=800&h=800&q=80",
  friesCheese:
    "https://images.unsplash.com/photo-1630387172878-516a7a77b8a6?auto=format&fit=crop&w=800&h=800&q=80",
  friesMeat:
    "https://images.unsplash.com/photo-1573086216559-98aefac24cfc?auto=format&fit=crop&w=800&h=800&q=80",
  shawarma:
    "https://images.unsplash.com/photo-1529006557810-274b9b2fc783?auto=format&fit=crop&w=800&h=800&q=80",
  shawarmaAlt:
    "https://images.unsplash.com/photo-1626700051175-6818013e5787?auto=format&fit=crop&w=800&h=800&q=80",
  shawarmaRice:
    "https://images.unsplash.com/photo-1603133872877-684f208fb274?auto=format&fit=crop&w=800&h=800&q=80",
  genericMeal:
    "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=800&h=800&q=80",
  genericMealAlt:
    "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&h=800&q=80",
  genericMealAlt2:
    "https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?auto=format&fit=crop&w=800&h=800&q=80",
  soup:
    "https://images.unsplash.com/photo-1547592160-23ac45744acd?auto=format&fit=crop&w=800&h=800&q=80",
  soupStew:
    "https://images.unsplash.com/photo-1604908177527-647923149544?auto=format&fit=crop&w=800&h=800&q=80",
  crepe:
    "https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?auto=format&fit=crop&w=800&h=800&q=80",
  waffle:
    "https://images.unsplash.com/photo-1562376552-0d160a2f238d?auto=format&fit=crop&w=800&h=800&q=80",
};

/** @deprecated use STOCK_IMAGES.genericMeal */
export const GENERIC_FOOD_IMAGE = STOCK_IMAGES.genericMeal;

/** halal-reviewed 2026-06 — unique URLs per dish type, no wine/bar/pork scenes */
export const STOCK_IMAGE_POOLS = {
  ice_cream: [STOCK_IMAGES.iceCreamCup, STOCK_IMAGES.iceCreamCone, STOCK_IMAGES.iceCreamScoop],
  juice: [
    STOCK_IMAGES.juiceGlass,
    STOCK_IMAGES.juiceOrange,
    STOCK_IMAGES.juiceLemonMint,
    STOCK_IMAGES.juicePineapple,
    STOCK_IMAGES.juiceWatermelon,
    STOCK_IMAGES.juiceStrawberry,
    STOCK_IMAGES.juiceMango,
    STOCK_IMAGES.smoothieBanana,
  ],
  fruit_plate: [STOCK_IMAGES.fruitPlate],
  dessert: [STOCK_IMAGES.dessert],
  salad: [STOCK_IMAGES.salad],
  burger: [STOCK_IMAGES.burger],
  pizza: [STOCK_IMAGES.pizza],
  shawarma: [STOCK_IMAGES.shawarma, STOCK_IMAGES.shawarmaAlt],
  shawarma_rice: [STOCK_IMAGES.shawarmaRice, STOCK_IMAGES.riceBiryani, STOCK_IMAGES.grill],
  grill: [STOCK_IMAGES.grill],
  coffee: [STOCK_IMAGES.coffee],
  cola: [STOCK_IMAGES.cola],
  pasta: [STOCK_IMAGES.pasta],
  rice: [STOCK_IMAGES.rice, STOCK_IMAGES.riceBiryani],
  fries: [STOCK_IMAGES.fries, STOCK_IMAGES.friesAlt],
  fries_cheese: [STOCK_IMAGES.friesCheese, STOCK_IMAGES.fries],
  fries_meat: [STOCK_IMAGES.friesMeat, STOCK_IMAGES.friesAlt],
  crepe: [STOCK_IMAGES.crepe, STOCK_IMAGES.waffle],
  soup: [STOCK_IMAGES.soup, STOCK_IMAGES.soupStew],
  generic: [STOCK_IMAGES.genericMeal, STOCK_IMAGES.genericMealAlt, STOCK_IMAGES.genericMealAlt2],
};

/** Previously shipped stock URLs — still replaced at runtime/backfill (includes wine-table legacy). */
const LEGACY_BUILTIN_STOCK_URLS = new Set([
  "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=800&h=800&q=80",
]);

export const ALL_STOCK_IMAGE_URLS = new Set([
  ...Object.values(STOCK_IMAGES),
  ...LEGACY_BUILTIN_STOCK_URLS,
]);

const JUICE_CATEGORY_RE =
  /عصير|عصائر|juice|juices|smoothie|سموذي|shake|shakes|كوكتيل/i;
const WATER_RE = /ماء|مياه|معدني|mineral\s*water|\bwater\b/i;
const AYRAN_RE = /لبن\s*عيران|(?<![\w])عيران|ayran|laban|doogh|(?<![\w])لبن(?![\w])/i;
const SODA_RE =
  /غازي|غازية|مشروب\s*غازي|soda|soft\s*drink|سبرا|sprite|fanta|pepsi|mirinda|7up|seven\s*up/i;
const TEA_RE = /(?<![\w])شاي(?![\w])|\btea\b/i;
const FRUIT_DRINK_RE =
  /عصير\s*ود|موز|فراولة|فراوله|مانجو|بطيخ|برتقال|اناناس|أناناس|تفاح|ليمون|رمان|كيوي|خوخ|توت/i;
const ICE_CREAM_RE = /ايس|آيس|ايسكريم|ice\s*cream|icecream|gelato|آيسكريم/i;
const CREPE_RE = /كريب|crepe|crêpe|وافل|waffle|pan\s*cake|pancake/i;
const FRUIT_PLATE_RE = /طبق فواكه|fruit plate|فواكه مقطعة|platter/i;
const DESSERT_CATEGORY_RE = /حلويات|حلى|dessert|cake|كيك|sweet/i;
const SALAD_CATEGORY_RE = /سلطة|سلطات|salad/i;
const SHAWARMA_RICE_RE = /قص\s*على\s*التمن|قص\s*ع\s*التمن|قص\s*بالتمن|shawarma\s*on\s*rice/i;
const FRIES_CHEESE_RE = /بتيت(?:ه|ة)?\s*بالجبن|بطاطا\s*بالجبن|cheese\s*fries/i;
const FRIES_MEAT_RE = /بتيت(?:ه|ة)?\s*بالقيم(?:ه|ة)?|بطاطا\s*بالقيم(?:ه|ة)?|loaded\s*fries|fries\s*with\s*meat/i;
const FRIES_RE = /بتيت(?:ه|ة)?|بيات|بطاطا|بطاطس|fries|chips/i;
const SHAWARMA_RE = /(?:^|\s)قص(?:\s|$)|كيلو\s*قص|\bقاس\b|شاورما|shawarma/i;
const RICE_RE = /تمن|تمén|أرز|رز|rice|برياني|biryani/i;
const SOUP_RE = /دولمة|مرق|شوربة|حساء|soup|stew|broth/i;

const AR_TO_EN_HINTS = [
  ["ماء معدني", "mineral water bottle glass"],
  ["مياه معدنية", "mineral water bottle glass"],
  ["لبن عيران", "ayran yogurt drink glass middle eastern"],
  ["عيران", "ayran yogurt drink glass"],
  ["مشروب غازي", "soft drink soda can glass"],
  ["شاي", "hot tea cup glass"],
  ["قص على التمن", "shawarma on rice platter iraqi"],
  ["قص بالتمن", "shawarma on rice platter iraqi"],
  ["كيلو قص", "shawarma meat wrap"],
  ["قص", "iraqi shawarma meat"],
  ["قاس", "iraqi shawarma meat"],
  ["بتيته بالجبن", "cheese fries"],
  ["بتيته بالقيمة", "loaded fries minced meat"],
  ["بتيته مقلية", "fried potato fries"],
  ["بتيته", "iraqi potato fries"],
  ["بيات", "iraqi potato fries"],
  ["تمن", "iraqi rice dish"],
  ["تمén", "iraqi rice dish"],
  ["قيمة", "minced meat qeema"],
  ["دولمة", "stuffed grape leaves soup"],
  ["مرق", "middle eastern stew"],
  ["شوربة", "soup bowl"],
  ["ايس كريم", "ice cream cup"],
  ["آيس كريم", "ice cream cup"],
  ["ايسكريم", "ice cream"],
  ["عصير", "fresh juice glass"],
  ["عصائر", "fresh juice glass"],
  ["العصائر", "fresh juice glass"],
  ["ليمون نعناع", "lemon mint juice"],
  ["ليمون", "lemon juice"],
  ["نعناع", "mint juice"],
  ["حمضيات", "citrus juice glass"],
  ["اناناس", "pineapple juice glass"],
  ["أناناس", "pineapple juice glass"],
  ["برتقال", "orange juice glass"],
  ["بطيخ", "watermelon juice glass"],
  ["فراولة", "strawberry smoothie"],
  ["مانجو", "mango juice glass"],
  ["موز", "banana smoothie glass"],
  ["تفاح", "apple juice glass"],
  ["رمان", "pomegranate juice glass"],
  ["طبق فواكه", "mixed fruit plate"],
  ["فواكه", "fruit plate"],
  ["برجر", "burger"],
  ["بيتزا", "pizza"],
  ["شاورما", "shawarma wrap"],
  ["مشاوي", "grilled meat platter"],
  ["كباب", "kebab skewers"],
  ["قهوة", "coffee cup"],
  ["شاي", "tea cup"],
  ["كولا", "cola drink"],
  ["دجاج", "grilled chicken"],
  ["لحم", "beef steak"],
  ["سمك", "grilled fish"],
  ["معكرونة", "pasta dish"],
  ["بطاطا", "french fries"],
  ["جبن", "cheese topping"],
];

const MIDDLE_EASTERN_TYPES = new Set([
  "shawarma",
  "shawarma_rice",
  "rice",
  "fries",
  "fries_cheese",
  "fries_meat",
  "grill",
  "soup",
]);

function cleanText(value) {
  return String(value || "").replace(/\s+/g, " ").trim();
}

function normalizeHaystack(itemName, categoryName) {
  return `${cleanText(itemName)} ${cleanText(categoryName)}`.toLowerCase();
}

function hasLatinChars(value) {
  return /[a-z]/i.test(String(value || ""));
}

function includesAny(haystack, patterns) {
  return patterns.some((pattern) => pattern.test(haystack));
}

function hashString(value) {
  const text = String(value || "");
  let hash = 0;
  for (let i = 0; i < text.length; i += 1) {
    hash = (hash * 31 + text.charCodeAt(i)) >>> 0;
  }
  return hash;
}

function pickFromPool(pool, itemName, categoryName, usedUrls = null) {
  const list = Array.isArray(pool) ? pool.filter(Boolean) : [];
  if (!list.length) return STOCK_IMAGES.genericMeal;

  const used = usedUrls instanceof Set ? usedUrls : null;
  const start = hashString(`${categoryName}::${itemName}`) % list.length;

  if (used) {
    for (let offset = 0; offset < list.length; offset += 1) {
      const url = list[(start + offset) % list.length];
      if (!used.has(url)) return url;
    }
    return null;
  }

  return list[start];
}

function buildPicsumFallback(itemName, categoryName, salt = 0) {
  const seed = hashString(`${categoryName}::${itemName}::${salt}`);
  return `https://picsum.photos/seed/sufrah-${seed}/800/800`;
}

function detectProductType(itemName, categoryName) {
  const hay = normalizeHaystack(itemName, categoryName);

  if (includesAny(hay, [ICE_CREAM_RE])) return "ice_cream";
  if (includesAny(hay, [CREPE_RE])) return "crepe";
  if (includesAny(hay, [FRUIT_PLATE_RE]) && !includesAny(hay, [JUICE_CATEGORY_RE])) return "fruit_plate";
  if (includesAny(hay, [SHAWARMA_RICE_RE])) return "shawarma_rice";
  if (includesAny(hay, [FRIES_CHEESE_RE])) return "fries_cheese";
  if (includesAny(hay, [FRIES_MEAT_RE])) return "fries_meat";
  if (includesAny(hay, [WATER_RE])) return "water";
  if (includesAny(hay, [AYRAN_RE])) return "ayran";
  if (includesAny(hay, [SODA_RE])) return "soda";
  if (includesAny(hay, [TEA_RE])) return "tea";
  if (includesAny(hay, [JUICE_CATEGORY_RE])) return "juice";
  if (
    includesAny(hay, [FRUIT_DRINK_RE]) &&
    !includesAny(hay, [DESSERT_CATEGORY_RE, /كيك|cake|برجر|burger|بيتزا|pizza|شاورما|قص/i])
  ) {
    return "juice";
  }
  if (includesAny(hay, [DESSERT_CATEGORY_RE])) return "dessert";
  if (includesAny(hay, [SALAD_CATEGORY_RE])) return "salad";
  if (/برجر|burger/i.test(hay)) return "burger";
  if (/بيتزا|pizza/i.test(hay)) return "pizza";
  if (includesAny(hay, [SHAWARMA_RE])) return "shawarma";
  if (/مشاوي|grill|kebab|كباب/i.test(hay)) return "grill";
  if (/قهوة|coffee|latte|espresso/i.test(hay)) return "coffee";
  if (/كولا|cola/i.test(hay)) return "cola";
  if (/معكرونة|pasta|مكرونة/i.test(hay)) return "pasta";
  if (includesAny(hay, [FRIES_RE])) return "fries";
  if (includesAny(hay, [RICE_RE])) return "rice";
  if (includesAny(hay, [SOUP_RE])) return "soup";

  return "generic";
}

function resolveJuiceImage(itemName, categoryName, usedUrls = null) {
  const hay = normalizeHaystack(itemName, categoryName);
  const pool = STOCK_IMAGE_POOLS.juice;
  if (/ليمون|نعناع|lemon|mint/i.test(hay)) return pickFromPool([STOCK_IMAGES.juiceLemonMint, STOCK_IMAGES.juiceGlass], itemName, categoryName, usedUrls) || STOCK_IMAGES.juiceLemonMint;
  if (/اناناس|أناناس|pineapple/i.test(hay)) return pickFromPool([STOCK_IMAGES.juicePineapple], itemName, categoryName, usedUrls) || STOCK_IMAGES.juicePineapple;
  if (/برتقال|orange|citrus|حمضيات/i.test(hay)) return pickFromPool([STOCK_IMAGES.juiceOrange], itemName, categoryName, usedUrls) || STOCK_IMAGES.juiceOrange;
  if (/بطيخ|watermelon/i.test(hay)) return pickFromPool([STOCK_IMAGES.juiceWatermelon], itemName, categoryName, usedUrls) || STOCK_IMAGES.juiceWatermelon;
  if (/فراولة|فراوله|strawberry/i.test(hay)) return pickFromPool([STOCK_IMAGES.juiceStrawberry], itemName, categoryName, usedUrls) || STOCK_IMAGES.juiceStrawberry;
  if (/مانجو|mango/i.test(hay)) return pickFromPool([STOCK_IMAGES.juiceMango], itemName, categoryName, usedUrls) || STOCK_IMAGES.juiceMango;
  if (/موز|banana/i.test(hay)) return pickFromPool([STOCK_IMAGES.smoothieBanana], itemName, categoryName, usedUrls) || STOCK_IMAGES.smoothieBanana;
  return pickFromPool(pool, itemName, categoryName, usedUrls) || STOCK_IMAGES.juiceGlass;
}

function resolveIceCreamImage(itemName, categoryName = "", usedUrls = null) {
  const hay = cleanText(itemName).toLowerCase();
  if (/قوقعة|قوقعه|كون|cone/i.test(hay)) {
    return pickFromPool([STOCK_IMAGES.iceCreamCone], itemName, categoryName, usedUrls) || STOCK_IMAGES.iceCreamCone;
  }
  if (/كور|سكوب|scoop|ball/i.test(hay)) {
    return pickFromPool([STOCK_IMAGES.iceCreamScoop], itemName, categoryName, usedUrls) || STOCK_IMAGES.iceCreamScoop;
  }
  return pickFromPool(STOCK_IMAGE_POOLS.ice_cream, itemName, categoryName, usedUrls) || STOCK_IMAGES.iceCreamCup;
}

function resolveStaticPlaceholderByType(type, itemName, categoryName, usedUrls = null) {
  switch (type) {
    case "ice_cream":
      return resolveIceCreamImage(itemName, categoryName, usedUrls);
    case "juice":
      return resolveJuiceImage(itemName, categoryName, usedUrls);
    case "fruit_plate":
      return pickFromPool(STOCK_IMAGE_POOLS.fruit_plate, itemName, categoryName, usedUrls) || STOCK_IMAGES.fruitPlate;
    case "dessert":
      return pickFromPool(STOCK_IMAGE_POOLS.dessert, itemName, categoryName, usedUrls) || STOCK_IMAGES.dessert;
    case "salad":
      return pickFromPool(STOCK_IMAGE_POOLS.salad, itemName, categoryName, usedUrls) || STOCK_IMAGES.salad;
    case "burger":
      return pickFromPool(STOCK_IMAGE_POOLS.burger, itemName, categoryName, usedUrls) || STOCK_IMAGES.burger;
    case "pizza":
      return pickFromPool(STOCK_IMAGE_POOLS.pizza, itemName, categoryName, usedUrls) || STOCK_IMAGES.pizza;
    case "shawarma":
      return pickFromPool(STOCK_IMAGE_POOLS.shawarma, itemName, categoryName, usedUrls) || STOCK_IMAGES.shawarma;
    case "shawarma_rice":
      return pickFromPool(STOCK_IMAGE_POOLS.shawarma_rice, itemName, categoryName, usedUrls) || STOCK_IMAGES.shawarmaRice;
    case "grill":
      return pickFromPool(STOCK_IMAGE_POOLS.grill, itemName, categoryName, usedUrls) || STOCK_IMAGES.grill;
    case "coffee":
      return pickFromPool(STOCK_IMAGE_POOLS.coffee, itemName, categoryName, usedUrls) || STOCK_IMAGES.coffee;
    case "cola":
      return pickFromPool(STOCK_IMAGE_POOLS.cola, itemName, categoryName, usedUrls) || STOCK_IMAGES.cola;
    case "pasta":
      return pickFromPool(STOCK_IMAGE_POOLS.pasta, itemName, categoryName, usedUrls) || STOCK_IMAGES.pasta;
    case "rice":
      return pickFromPool(STOCK_IMAGE_POOLS.rice, itemName, categoryName, usedUrls) || STOCK_IMAGES.rice;
    case "fries":
      return pickFromPool(STOCK_IMAGE_POOLS.fries, itemName, categoryName, usedUrls) || STOCK_IMAGES.fries;
    case "fries_cheese":
      return pickFromPool(STOCK_IMAGE_POOLS.fries_cheese, itemName, categoryName, usedUrls) || STOCK_IMAGES.friesCheese;
    case "fries_meat":
      return pickFromPool(STOCK_IMAGE_POOLS.fries_meat, itemName, categoryName, usedUrls) || STOCK_IMAGES.friesMeat;
    case "soup":
      return pickFromPool(STOCK_IMAGE_POOLS.soup, itemName, categoryName, usedUrls) || STOCK_IMAGES.soup;
    case "crepe":
      return /وافل|waffle/i.test(cleanText(itemName).toLowerCase())
        ? pickFromPool([STOCK_IMAGES.waffle], itemName, categoryName, usedUrls) || STOCK_IMAGES.waffle
        : pickFromPool(STOCK_IMAGE_POOLS.crepe, itemName, categoryName, usedUrls) || STOCK_IMAGES.crepe;
    default:
      return pickFromPool(STOCK_IMAGE_POOLS.generic, itemName, categoryName, usedUrls) || STOCK_IMAGES.genericMeal;
  }
}

function translateHints(text) {
  const source = cleanText(text).toLowerCase();
  if (!source) return "";
  const parts = [];
  for (const [ar, en] of AR_TO_EN_HINTS) {
    if (source.includes(ar)) parts.push(en);
  }
  if (hasLatinChars(source)) parts.push(source);
  return parts.join(" ").trim();
}

export const MENU_SAFE_SEARCH_SUFFIX = "halal no alcohol no wine no beer no pork";

export function appendMenuSafeSearchTerms(query) {
  const base = cleanText(query);
  if (!base) return MENU_SAFE_SEARCH_SUFFIX;
  if (/halal|no alcohol|no wine|no pork/i.test(base)) return base;
  return `${base} ${MENU_SAFE_SEARCH_SUFFIX}`;
}

export function buildPlaceholderSearchQuery(itemName, categoryName = "") {
  const item = cleanText(itemName);
  const category = cleanText(categoryName);
  const type = detectProductType(item, category);
  let query = "";

  if (type === "ice_cream") query = "ice cream dessert";
  else if (type === "water") query = "mineral water bottle glass";
  else if (type === "ayran") query = "ayran yogurt drink glass middle eastern";
  else if (type === "soda") query = "soft drink soda can glass";
  else if (type === "tea") query = "hot tea cup glass";
  else if (type === "cola") query = "cola soda drink glass";
  else if (type === "juice") {
    const translated = translateHints(`${item} ${category}`);
    query = translated ? `${translated} drink glass` : "fresh fruit juice glass";
  } else if (type === "fruit_plate") query = "mixed fresh fruit platter";
  else {
    const translated = translateHints(`${item} ${category}`);
    const regional = MIDDLE_EASTERN_TYPES.has(type) ? " middle eastern iraqi" : "";
    if (translated) query = `${translated}${regional} food dish photo`;
    else if (hasLatinChars(item)) query = `${item}${regional} food dish photo`;
    else if (hasLatinChars(category)) query = `${category}${regional} food dish photo`;
    else query = "restaurant food dish photo";
  }

  return appendMenuSafeSearchTerms(query);
}

export function resolveStaticPlaceholderImage(itemName, categoryName = "") {
  const type = detectProductType(itemName, categoryName);
  return resolveStaticPlaceholderByType(type, itemName, categoryName);
}

export function resolveUniqueStaticPlaceholder(itemName, categoryName = "", usedUrls = null) {
  const used = usedUrls instanceof Set ? usedUrls : new Set();
  const type = detectProductType(itemName, categoryName);

  let image = resolveStaticPlaceholderByType(type, itemName, categoryName, used);
  if (image && !used.has(image)) {
    used.add(image);
    return image;
  }

  image = pickFromPool(STOCK_IMAGE_POOLS.generic, itemName, categoryName, used);
  if (image && !used.has(image)) {
    used.add(image);
    return image;
  }

  for (let salt = 0; salt < 8; salt += 1) {
    const candidate = buildPicsumFallback(itemName, categoryName, salt);
    if (!used.has(candidate)) {
      used.add(candidate);
      return candidate;
    }
  }

  const fallback = buildPicsumFallback(itemName, categoryName, used.size);
  used.add(fallback);
  return fallback;
}

export { detectProductType };

/** Built-in stock URLs shipped with the app — replaced at runtime when still assigned. */
export function isBuiltinStockImage(url) {
  const raw = cleanText(url);
  if (!raw) return false;
  return ALL_STOCK_IMAGE_URLS.has(raw);
}

/** Placeholders eligible for manual backfill refresh (built-in stock + picsum). */
export function isRefreshablePlaceholder(url) {
  const raw = cleanText(url);
  if (!raw) return false;
  if (ALL_STOCK_IMAGE_URLS.has(raw)) return true;
  if (/picsum\.photos/i.test(raw)) return true;
  return false;
}

/** @deprecated prefer isBuiltinStockImage or isRefreshablePlaceholder */
export function isStockPlaceholderImage(url) {
  return isRefreshablePlaceholder(url);
}

/** User-uploaded images on our API/storage — keep as-is. */
export function isTrustedMenuImage(url) {
  const raw = cleanText(url);
  if (!raw) return false;
  if (raw.startsWith("data:") || raw.startsWith("blob:")) return true;
  if (raw.startsWith("/") && !raw.startsWith("//")) return true;
  if (/\/storage\/|\/uploads\//i.test(raw)) return true;
  if (/^https?:\/\//i.test(raw)) return true;
  return false;
}

export function isUserUploadedImage(url) {
  const raw = cleanText(url);
  if (!raw) return false;
  if (raw.startsWith("data:") || raw.startsWith("blob:")) return true;
  if (raw.startsWith("/") && !raw.startsWith("//")) return true;
  if (/\/storage\/|\/uploads\//i.test(raw)) return true;
  if (/cdn\.tawlah\.rest\/(restaurants|malls|safrah)\//i.test(raw)) return true;
  return false;
}

export function resolveMenuItemImage(item, categoryName = "") {
  const existing = cleanText(item?.image || item?.imageUrl);
  if (existing && !isBuiltinStockImage(existing)) return existing;
  return resolveStaticPlaceholderImage(item?.name, categoryName);
}

export function resolveMenuItemImageUnique(item, categoryName = "", usedUrls = null) {
  const used = usedUrls instanceof Set ? usedUrls : new Set();
  const name = cleanText(item?.name);
  let image = resolveMenuItemImage(item, categoryName);

  if (!image) return "";

  if (isUserUploadedImage(image)) {
    used.add(image);
    return image;
  }

  if (used.has(image)) {
    image = resolveUniqueStaticPlaceholder(name, categoryName, used);
  } else {
    used.add(image);
  }

  return image;
}

export function resolveMenuItemsImages(items, getCategoryName) {
  const list = Array.isArray(items) ? items : [];
  const usedUrls = new Set();

  return list.map((item) => {
    const categoryName =
      typeof getCategoryName === "function"
        ? cleanText(getCategoryName(item))
        : cleanText(getCategoryName);
    const imageUrl = resolveMenuItemImageUnique(item, categoryName, usedUrls);
    return { ...item, imageUrl, image: imageUrl };
  });
}

export function resolveMenuCategoriesImages(categories) {
  const usedUrls = new Set();

  return (Array.isArray(categories) ? categories : []).map((category) => ({
    ...category,
    items: (Array.isArray(category?.items) ? category.items : []).map((item) => {
      const image = resolveMenuItemImageUnique(item, category?.name, usedUrls);
      return { ...item, image, imageUrl: image };
    }),
  }));
}
