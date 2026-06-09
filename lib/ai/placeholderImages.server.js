const GENERIC_FOOD_IMAGE =
  "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&h=800&q=80";

const CATEGORY_FALLBACKS = [
  {
    keys: ["burger", "burgers", "برجر", "سندويش", "sandwich"],
    url: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&h=800&q=80",
  },
  {
    keys: ["pizza", "بيتزا"],
    url: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&h=800&q=80",
  },
  {
    keys: ["grill", "grills", "kebab", "shawarma", "مشاوي", "شاورما", "كباب", "لحم"],
    url: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&h=800&q=80",
  },
  {
    keys: ["drink", "drinks", "juice", "coffee", "مشروبات", "عصير", "قهوة", "شاي", "tea"],
    url: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=800&h=800&q=80",
  },
  {
    keys: ["dessert", "desserts", "cake", "sweet", "حلويات", "كيك", "حلى"],
    url: "https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=800&h=800&q=80",
  },
  {
    keys: ["salad", "سلطات", "سلطة"],
    url: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=800&h=800&q=80",
  },
  {
    keys: ["pasta", "معكرونة", "مكرونة"],
    url: "https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?auto=format&fit=crop&w=800&h=800&q=80",
  },
  {
    keys: ["rice", "أرز", "رز", "برياني", "برياني"],
    url: "https://images.unsplash.com/photo-1604908554027-4f6a7f6b3fb2?auto=format&fit=crop&w=800&h=800&q=80",
  },
  {
    keys: ["fries", "بطاطا", "potato"],
    url: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=800&h=800&q=80",
  },
  {
    keys: ["breakfast", "فطور", "بيض", "egg"],
    url: "https://images.unsplash.com/photo-1481931715705-36f8e3118594?auto=format&fit=crop&w=800&h=800&q=80",
  },
];

const ITEM_KEYWORD_FALLBACKS = [
  {
    keys: ["burger", "برجر"],
    url: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&h=800&q=80",
  },
  {
    keys: ["cheese", "جبن", "cheeseburger"],
    url: "https://images.unsplash.com/photo-1572802419224-296b0aeee0d9?auto=format&fit=crop&w=800&h=800&q=80",
  },
  {
    keys: ["bbq", "smash", "دبل"],
    url: "https://images.unsplash.com/photo-1553979459-d2229ba7433b?auto=format&fit=crop&w=800&h=800&q=80",
  },
  {
    keys: ["cola", "كولا", "soda", "pepsi"],
    url: "https://images.unsplash.com/photo-1581636625402-29b2a704ef13?auto=format&fit=crop&w=800&h=800&q=80",
  },
  {
    keys: ["coffee", "قهوة", "latte", "espresso"],
    url: "https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&w=800&h=800&q=80",
  },
  {
    keys: ["lemon", "mint", "ليمون", "نعناع"],
    url: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=800&h=800&q=80",
  },
  {
    keys: ["shawarma", "شاورما"],
    url: "https://images.unsplash.com/photo-1529006557810-274b9b2fc783?auto=format&fit=crop&w=800&h=800&q=80",
  },
  {
    keys: ["pizza", "بيتزا"],
    url: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&h=800&q=80",
  },
  {
    keys: ["fries", "بطاطا"],
    url: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=800&h=800&q=80",
  },
  {
    keys: ["slider", "sliders"],
    url: "https://images.unsplash.com/photo-1541592106381-b31e9677c0e5?auto=format&fit=crop&w=800&h=800&q=80",
  },
];

const AR_TO_EN_HINTS = [
  ["برجر", "burger"],
  ["بيتزا", "pizza"],
  ["شاورما", "shawarma"],
  ["مشاوي", "grilled meat"],
  ["كباب", "kebab"],
  ["فلافل", "falafel"],
  ["حمص", "hummus"],
  ["سلطة", "salad"],
  ["عصير", "juice"],
  ["قهوة", "coffee"],
  ["شاي", "tea"],
  ["كولا", "cola"],
  ["بطاطا", "fries"],
  ["أرز", "rice"],
  ["رز", "rice"],
  ["دجاج", "chicken"],
  ["لحم", "beef"],
  ["سمك", "fish"],
  ["كيك", "cake"],
  ["حلويات", "dessert"],
  ["معكرونة", "pasta"],
  ["سندويش", "sandwich"],
  ["فطور", "breakfast"],
];

function cleanText(value) {
  return String(value || "").replace(/\s+/g, " ").trim();
}

function hasLatinChars(value) {
  return /[a-z]/i.test(String(value || ""));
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

function matchFallback(list, ...values) {
  const haystack = values
    .map((value) => cleanText(value).toLowerCase())
    .filter(Boolean)
    .join(" ");
  if (!haystack) return null;
  for (const entry of list) {
    if (entry.keys.some((key) => haystack.includes(String(key).toLowerCase()))) {
      return entry.url;
    }
  }
  return null;
}

export function buildPlaceholderSearchQuery(itemName, categoryName = "") {
  const item = cleanText(itemName);
  const category = cleanText(categoryName);
  const translated = translateHints(`${item} ${category}`);
  if (translated) return `${translated} food`;
  if (hasLatinChars(item)) return `${item} food`;
  if (hasLatinChars(category)) return `${category} food`;
  return "restaurant food dish";
}

export function resolveStaticPlaceholderImage(itemName, categoryName = "") {
  return (
    matchFallback(ITEM_KEYWORD_FALLBACKS, itemName, categoryName) ||
    matchFallback(CATEGORY_FALLBACKS, categoryName, itemName) ||
    GENERIC_FOOD_IMAGE
  );
}

async function searchPexels(query, apiKey) {
  const q = cleanText(query);
  if (!q || !apiKey) return null;

  const url = new URL("https://api.pexels.com/v1/search");
  url.searchParams.set("query", q);
  url.searchParams.set("per_page", "1");
  url.searchParams.set("orientation", "square");

  try {
    const res = await fetch(url.toString(), {
      headers: { Authorization: apiKey },
      cache: "no-store",
    });
    if (!res.ok) return null;
    const json = await res.json().catch(() => null);
    const photo = Array.isArray(json?.photos) ? json.photos[0] : null;
    const src = photo?.src;
    return src?.medium || src?.large || src?.large2x || src?.small || null;
  } catch {
    return null;
  }
}

export async function resolvePlaceholderImage(itemName, categoryName = "", options = {}) {
  const apiKey = cleanText(options.pexelsApiKey || process.env.PEXELS_API_KEY);
  const query = buildPlaceholderSearchQuery(itemName, categoryName);
  const remote = apiKey ? await searchPexels(query, apiKey) : null;
  return remote || resolveStaticPlaceholderImage(itemName, categoryName);
}

async function mapWithConcurrency(items, concurrency, mapper) {
  const results = new Array(items.length);
  let cursor = 0;

  async function worker() {
    while (cursor < items.length) {
      const index = cursor;
      cursor += 1;
      results[index] = await mapper(items[index], index);
    }
  }

  const workers = Array.from({ length: Math.min(concurrency, items.length) }, () => worker());
  await Promise.all(workers);
  return results;
}

export async function resolvePlaceholderImagesBatch(items, options = {}) {
  const list = Array.isArray(items) ? items : [];
  const cache = new Map();
  const concurrency = Math.max(1, Math.min(Number(options.concurrency) || 4, 6));

  return mapWithConcurrency(list, concurrency, async (entry) => {
    const name = cleanText(entry?.name);
    const category = cleanText(entry?.category);
    const key = `${category.toLowerCase()}::${name.toLowerCase()}`;
    if (!name) {
      return { name, category, image: resolveStaticPlaceholderImage(name, category) };
    }
    if (cache.has(key)) {
      return { name, category, image: cache.get(key) };
    }
    const image = await resolvePlaceholderImage(name, category, options);
    cache.set(key, image);
    return { name, category, image };
  });
}
