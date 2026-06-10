/** Curated Unsplash URLs — product-type first, not raw ingredients. */
export const STOCK_IMAGES = {
  juiceGlass:
    "https://images.unsplash.com/photo-1622597467836-f32821f2561c?auto=format&fit=crop&w=800&h=800&q=80",
  juiceOrange:
    "https://images.unsplash.com/photo-1621506281-7c3f68829438?auto=format&fit=crop&w=800&h=800&q=80",
  juiceLemonMint:
    "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=800&h=800&q=80",
  juicePineapple:
    "https://images.unsplash.com/photo-1600271886742-f049cd451bba?auto=format&fit=crop&w=800&h=800&q=80",
  juiceWatermelon:
    "https://images.unsplash.com/photo-1546173159-315724a31696?auto=format&fit=crop&w=800&h=800&q=80",
  juiceStrawberry:
    "https://images.unsplash.com/photo-1505252585461-04db1eb84625?auto=format&fit=crop&w=800&h=800&q=80",
  juiceMango:
    "https://images.unsplash.com/photo-1600271886742-f049cd451bba?auto=format&fit=crop&w=800&h=800&q=80",
  smoothieBanana:
    "https://images.unsplash.com/photo-1505252585461-04db1eb84625?auto=format&fit=crop&w=800&h=800&q=80",
  iceCreamCup:
    "https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=800&h=800&q=80",
  iceCreamCone:
    "https://images.unsplash.com/photo-1501443762878-4972d53f5ef0?auto=format&fit=crop&w=800&h=800&q=80",
  iceCreamScoop:
    "https://images.unsplash.com/photo-1497034825429-c77d1a80fc4c?auto=format&fit=crop&w=800&h=800&q=80",
  fruitPlate:
    "https://images.unsplash.com/photo-1610348728811-84333ddd7c16?auto=format&fit=crop&w=800&h=800&q=80",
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
  dessert:
    "https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=800&h=800&q=80",
  salad:
    "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=800&h=800&q=80",
  pasta:
    "https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?auto=format&fit=crop&w=800&h=800&q=80",
  rice:
    "https://images.unsplash.com/photo-1604908554027-4f6a7f6b3fb2?auto=format&fit=crop&w=800&h=800&q=80",
  fries:
    "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=800&h=800&q=80",
  shawarma:
    "https://images.unsplash.com/photo-1529006557810-274b9b2fc783?auto=format&fit=crop&w=800&h=800&q=80",
  genericMeal:
    "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=800&h=800&q=80",
  crepe:
    "https://images.unsplash.com/photo-1519676867249-f03562e64548?auto=format&fit=crop&w=800&h=800&q=80",
  waffle:
    "https://images.unsplash.com/photo-1562376552-0d160a436986?auto=format&fit=crop&w=800&h=800&q=80",
};

/** @deprecated use STOCK_IMAGES.genericMeal */
export const GENERIC_FOOD_IMAGE = STOCK_IMAGES.genericMeal;

/** All stock URLs — used to detect auto-assigned images eligible for refresh. */
export const ALL_STOCK_IMAGE_URLS = new Set(Object.values(STOCK_IMAGES));

const JUICE_CATEGORY_RE =
  /عصير|عصائر|juice|juices|مشروب|مشروبات|drink|drinks|smoothie|سموذي|shake|shakes|كوكتيل/i;
const ICE_CREAM_RE = /ايس|آيس|ايسكريم|ice\s*cream|icecream|gelato|آيسكريم/i;
const CREPE_RE = /كريب|crepe|crêpe|وافل|waffle|pan\s*cake|pancake/i;
const FRUIT_PLATE_RE = /طبق فواكه|fruit plate|فواكه مقطعة|platter/i;
const DESSERT_CATEGORY_RE = /حلويات|حلى|dessert|cake|كيك|sweet/i;
const SALAD_CATEGORY_RE = /سلطة|سلطات|salad/i;

const AR_TO_EN_HINTS = [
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
];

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

function detectProductType(itemName, categoryName) {
  const hay = normalizeHaystack(itemName, categoryName);

  if (includesAny(hay, [ICE_CREAM_RE])) return "ice_cream";
  if (includesAny(hay, [CREPE_RE])) return "crepe";
  if (includesAny(hay, [FRUIT_PLATE_RE]) && !includesAny(hay, [JUICE_CATEGORY_RE])) return "fruit_plate";
  if (includesAny(hay, [JUICE_CATEGORY_RE])) return "juice";
  if (includesAny(hay, [DESSERT_CATEGORY_RE])) return "dessert";
  if (includesAny(hay, [SALAD_CATEGORY_RE])) return "salad";
  if (/برجر|burger/i.test(hay)) return "burger";
  if (/بيتزا|pizza/i.test(hay)) return "pizza";
  if (/شاورما|shawarma/i.test(hay)) return "shawarma";
  if (/مشاوي|grill|kebab|كباب/i.test(hay)) return "grill";
  if (/قهوة|coffee|latte|espresso/i.test(hay)) return "coffee";
  if (/كولا|cola|soda|pepsi/i.test(hay)) return "cola";
  if (/معكرونة|pasta|مكرونة/i.test(hay)) return "pasta";
  if (/أرز|رز|rice|برياني/i.test(hay)) return "rice";
  if (/بطاطا|fries/i.test(hay)) return "fries";

  return "generic";
}

function resolveJuiceImage(itemName, categoryName) {
  const hay = normalizeHaystack(itemName, categoryName);
  if (/ليمون|نعناع|lemon|mint/i.test(hay)) return STOCK_IMAGES.juiceLemonMint;
  if (/اناناس|أناناس|pineapple/i.test(hay)) return STOCK_IMAGES.juicePineapple;
  if (/برتقال|orange|citrus|حمضيات/i.test(hay)) return STOCK_IMAGES.juiceOrange;
  if (/بطيخ|watermelon/i.test(hay)) return STOCK_IMAGES.juiceWatermelon;
  if (/فراولة|فراوله|strawberry/i.test(hay)) return STOCK_IMAGES.juiceStrawberry;
  if (/مانجو|mango/i.test(hay)) return STOCK_IMAGES.juiceMango;
  if (/موز|banana|فراولة|strawberry/i.test(hay)) return STOCK_IMAGES.smoothieBanana;
  if (/حمضيات|citrus/i.test(hay)) return STOCK_IMAGES.juiceOrange;
  if (/عصير/i.test(hay)) return STOCK_IMAGES.juiceGlass;
  if (/تفاح|apple/i.test(hay)) return STOCK_IMAGES.juiceGlass;
  if (/رمان|pomegranate/i.test(hay)) return STOCK_IMAGES.juiceGlass;
  return STOCK_IMAGES.juiceGlass;
}

function resolveIceCreamImage(itemName) {
  const hay = cleanText(itemName).toLowerCase();
  if (/قوقعة|كون|cone/i.test(hay)) return STOCK_IMAGES.iceCreamCone;
  if (/كور|سكوب|scoop|ball/i.test(hay)) return STOCK_IMAGES.iceCreamScoop;
  if (/قدح|كوب|cup/i.test(hay)) return STOCK_IMAGES.iceCreamCup;
  return STOCK_IMAGES.iceCreamCup;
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

export function buildPlaceholderSearchQuery(itemName, categoryName = "") {
  const item = cleanText(itemName);
  const category = cleanText(categoryName);
  const type = detectProductType(item, category);

  if (type === "ice_cream") {
    if (/cone|قوقعة|كون/i.test(item)) return "ice cream cone dessert";
    if (/scoop|كور|ball/i.test(item)) return "ice cream scoops dessert";
    return "ice cream cup dessert";
  }
  if (type === "juice") {
    const translated = translateHints(`${item} ${category}`);
    if (translated) return `${translated} drink glass`;
    return "fresh fruit juice glass";
  }
  if (type === "fruit_plate") return "mixed fresh fruit platter";

  const translated = translateHints(`${item} ${category}`);
  if (translated) return `${translated} food dish`;
  if (hasLatinChars(item)) return `${item} food dish`;
  if (hasLatinChars(category)) return `${category} food dish`;
  return "restaurant food dish";
}

export function resolveStaticPlaceholderImage(itemName, categoryName = "") {
  const type = detectProductType(itemName, categoryName);

  switch (type) {
    case "ice_cream":
      return resolveIceCreamImage(itemName);
    case "juice":
      return resolveJuiceImage(itemName, categoryName);
    case "fruit_plate":
      return STOCK_IMAGES.fruitPlate;
    case "dessert":
      return STOCK_IMAGES.dessert;
    case "salad":
      return STOCK_IMAGES.salad;
    case "burger":
      return STOCK_IMAGES.burger;
    case "pizza":
      return STOCK_IMAGES.pizza;
    case "shawarma":
      return STOCK_IMAGES.shawarma;
    case "grill":
      return STOCK_IMAGES.grill;
    case "coffee":
      return STOCK_IMAGES.coffee;
    case "cola":
      return STOCK_IMAGES.cola;
    case "pasta":
      return STOCK_IMAGES.pasta;
    case "rice":
      return STOCK_IMAGES.rice;
    case "fries":
      return STOCK_IMAGES.fries;
    case "crepe":
      return /وافل|waffle/i.test(cleanText(itemName).toLowerCase())
        ? STOCK_IMAGES.waffle
        : STOCK_IMAGES.crepe;
    default:
      return STOCK_IMAGES.genericMeal;
  }
}

export { detectProductType };

export function resolveMenuItemImage(item, categoryName = "") {
  const existing = String(item?.image || item?.imageUrl || "").trim();
  if (existing) return existing;
  return resolveStaticPlaceholderImage(item?.name, categoryName);
}

export function isStockPlaceholderImage(url) {
  const raw = cleanText(url);
  if (!raw) return false;
  if (ALL_STOCK_IMAGE_URLS.has(raw)) return true;
  // legacy generic salad URL from older builds
  if (raw.includes("photo-1546069901-ba9599a7e63c")) return true;
  // raw-ingredient URLs from older keyword table
  if (raw.includes("photo-1550258987-190a2d41a8ba")) return true; // whole pineapple
  if (raw.includes("photo-1547514701-42782101795e")) return true; // whole oranges
  if (raw.includes("photo-1595475207225-428b62bda831")) return true; // watermelon slices
  return false;
}
