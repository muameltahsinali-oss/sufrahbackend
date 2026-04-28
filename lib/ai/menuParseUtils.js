function cleanText(value) {
  return String(value || "").replace(/\s+/g, " ").trim();
}

function hasAny(text, list) {
  const source = String(text || "").toLowerCase();
  return list.some((token) => source.includes(token));
}

function inferPriceBand(transcript) {
  const t = String(transcript || "").toLowerCase();
  if (hasAny(t, ["اقتصادي", "رخيص", "budget", "cheap", "low price"])) return "low";
  if (hasAny(t, ["راقي", "فاخر", "luxury", "premium", "high end"])) return "high";
  return "mid";
}

function inferBasePrice(itemName, categoryName, currency, transcript) {
  const full = `${itemName} ${categoryName}`.toLowerCase();
  const band = inferPriceBand(transcript);
  const isUsd = currency === "USD";

  const baseMap = [
    { keys: ["coffee", "قهوة", "espresso", "امريكانو"], usd: 3.5, iqd: 4500 },
    { keys: ["tea", "شاي"], usd: 2.0, iqd: 2500 },
    { keys: ["cola", "بيبسي", "كولا", "juice", "عصير", "water", "ماء"], usd: 1.5, iqd: 2000 },
    { keys: ["burger", "بركر", "ساندويش", "sandwich"], usd: 6.5, iqd: 8500 },
    { keys: ["pizza", "بيتزا"], usd: 9.0, iqd: 12000 },
    { keys: ["shawarma", "شاورما", "kebab", "كباب", "مشاوي", "grill"], usd: 7.0, iqd: 9000 },
    { keys: ["dessert", "حلو", "cake", "كيك", "ice cream", "ايس كريم"], usd: 4.0, iqd: 5000 },
  ];

  const found = baseMap.find((entry) => entry.keys.some((k) => full.includes(k)));
  const fallback = isUsd ? 5.0 : 7000;
  const base = found ? (isUsd ? found.usd : found.iqd) : fallback;

  const factor = band === "low" ? 0.8 : band === "high" ? 1.25 : 1;
  return base * factor;
}

function normalizePrice(value, { itemName, categoryName, currency, transcript }) {
  let n = Number(value);
  if (!Number.isFinite(n) || n <= 0) {
    n = inferBasePrice(itemName, categoryName, currency, transcript);
  }

  if (currency === "USD") {
    const bounded = Math.min(80, Math.max(0.5, n));
    return Math.round(bounded * 10) / 10;
  }

  const bounded = Math.min(200000, Math.max(500, n));
  return Math.round(bounded / 250) * 250;
}

function extractCategoriesFromTranscript(transcript, currency) {
  const t = cleanText(transcript).toLowerCase();
  const patterns = [
    { category: "Burgers", keys: ["burger", "burgers", "بركر"] },
    { category: "Pizza", keys: ["pizza", "بيتزا"] },
    { category: "Grills", keys: ["grill", "kebab", "shawarma", "مشاوي", "شاورما", "كباب"] },
    { category: "Drinks", keys: ["drinks", "juice", "cola", "مشروبات", "عصير", "قهوة", "coffee"] },
    { category: "Desserts", keys: ["dessert", "cake", "ice cream", "حلويات", "كيك"] },
  ];

  const found = patterns.filter((p) => p.keys.some((k) => t.includes(k)));
  const categories = found.map((p) => ({
    name: p.category,
    items: [
      {
        name: `${p.category} Special`,
        price: normalizePrice(null, {
          itemName: `${p.category} Special`,
          categoryName: p.category,
          currency,
          transcript,
        }),
        estimated: true,
      },
    ],
  }));
  return categories.slice(0, 6);
}

export function buildGeneralizedPrompt(transcript, locale, { retry = false } = {}) {
  const instructionEn = [
    "Interpret the restaurant menu from broad or vague user input.",
    "Infer likely categories and items from overall restaurant pattern.",
    "If item price is missing, estimate a realistic price.",
    "Return strict JSON only with: menu_name_suggestion, categories[{name,items[{name,price}]}].",
    "Never return empty categories unless input is truly unrelated to food.",
  ].join(" ");
  const instructionAr = [
    "فسر وصف المطعم حتى لو كان عام أو غير دقيق.",
    "استنتج التصنيفات والأصناف من النمط العام للمطعم.",
    "إذا السعر غير مذكور قدّر سعر منطقي.",
    "أرجع JSON فقط بالشكل: menu_name_suggestion و categories[{name,items[{name,price}]}].",
    "لا ترجع تصنيفات فارغة إلا إذا النص غير متعلق بالطعام فعلاً.",
  ].join(" ");

  const retryHint = retry
    ? locale === "ar"
      ? "محاولة ثانية: وسّع الاستنتاج أكثر واملأ الأسعار التقديرية للصنف الناقص."
      : "Second attempt: broaden inference and fill missing prices with reasonable estimates."
    : "";

  const instruction = locale === "ar" ? instructionAr : instructionEn;
  return `${instruction}\n${retryHint}\nUserInput:\n${cleanText(transcript)}`;
}

export async function parseAiWithFallback(parseFn, { transcript, locale }) {
  const firstPrompt = buildGeneralizedPrompt(transcript, locale, { retry: false });
  const first = await parseFn(firstPrompt);
  const firstCategories = Array.isArray(first?.data?.categories) ? first.data.categories : [];
  if (firstCategories.length) return first;

  const secondPrompt = buildGeneralizedPrompt(transcript, locale, { retry: true });
  return parseFn(secondPrompt);
}

export function normalizeAiCatalog(rawData, { transcript, currency = "IQD" }) {
  const categoriesRaw = Array.isArray(rawData?.categories) ? rawData.categories : [];
  const sourceCategories = categoriesRaw.length ? categoriesRaw : extractCategoriesFromTranscript(transcript, currency);

  let estimatedCount = 0;
  const categories = sourceCategories
    .map((category) => {
      const categoryName = cleanText(category?.name);
      if (!categoryName) return null;

      const items = (Array.isArray(category?.items) ? category.items : [])
        .map((item) => {
          const itemName = cleanText(item?.name);
          if (!itemName) return null;
          const priceBefore = Number(item?.price);
          const price = normalizePrice(item?.price, {
            itemName,
            categoryName,
            currency,
            transcript,
          });
          const estimated = !Number.isFinite(priceBefore) || priceBefore <= 0 || item?.estimated === true;
          if (estimated) estimatedCount += 1;
          return { name: itemName, price, estimated };
        })
        .filter(Boolean);

      if (!items.length) {
        const fallbackName = localeSafeFallbackItemName(categoryName);
        const fallbackPrice = normalizePrice(null, {
          itemName: fallbackName,
          categoryName,
          currency,
          transcript,
        });
        estimatedCount += 1;
        return {
          name: categoryName,
          items: [{ name: fallbackName, price: fallbackPrice, estimated: true }],
        };
      }
      return { name: categoryName, items };
    })
    .filter(Boolean);

  return {
    menuNameSuggestion: cleanText(rawData?.menu_name_suggestion),
    categories,
    estimatedCount,
  };
}

function localeSafeFallbackItemName(categoryName) {
  const ar = /[\u0600-\u06FF]/.test(categoryName);
  return ar ? `${categoryName} مميز` : `${categoryName} Special`;
}
