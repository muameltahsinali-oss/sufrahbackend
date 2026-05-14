function cleanText(value) {
  return String(value || "").replace(/\s+/g, " ").trim();
}

const ALLOWED_FONT_FAMILIES = new Set(["system", "inter", "serif", "mono"]);

function normalizeHexColor(value) {
  const s = String(value || "").trim();
  if (/^#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})$/.test(s)) return s;
  return "";
}

function readAlias(source, aliases) {
  if (!source || typeof source !== "object") return "";
  for (const key of aliases) {
    const value = cleanText(source[key]);
    if (value) return value;
  }
  return "";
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

function inferBasePrice(itemName, categoryName, transcript) {
  const full = `${itemName} ${categoryName}`.toLowerCase();
  const band = inferPriceBand(transcript);

  const baseMap = [
    { keys: ["coffee", "قهوة", "espresso", "امريكانو"], iqd: 4500 },
    { keys: ["tea", "شاي"], iqd: 2500 },
    { keys: ["cola", "بيبسي", "كولا", "juice", "عصير", "water", "ماء"], iqd: 2000 },
    { keys: ["burger", "بركر", "ساندويش", "sandwich"], iqd: 8500 },
    { keys: ["pizza", "بيتزا"], iqd: 12000 },
    { keys: ["shawarma", "شاورما", "kebab", "كباب", "مشاوي", "grill"], iqd: 9000 },
    { keys: ["dessert", "حلو", "cake", "كيك", "ice cream", "ايس كريم"], iqd: 5000 },
  ];

  const found = baseMap.find((entry) => entry.keys.some((k) => full.includes(k)));
  const base = found ? found.iqd : 7000;

  const factor = band === "low" ? 0.8 : band === "high" ? 1.25 : 1;
  return base * factor;
}

function normalizePrice(value, { itemName, categoryName, transcript }) {
  let n = Number(value);
  if (!Number.isFinite(n) || n <= 0) {
    n = inferBasePrice(itemName, categoryName, transcript);
  }

  const bounded = Math.min(200000, Math.max(500, n));
  return Math.round(bounded / 250) * 250;
}

function extractCategoriesFromTranscript(transcript) {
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
    "Prices are in Iraqi Dinar (IQD), whole numbers.",
  ].join(" ");
  const instructionAr = [
    "فسر وصف المطعم حتى لو كان عام أو غير دقيق.",
    "استنتج التصنيفات والأصناف من النمط العام للمطعم.",
    "إذا السعر غير مذكور قدّر سعر منطقي.",
    "أرجع JSON فقط بالشكل: menu_name_suggestion و categories[{name,items[{name,price}]}].",
    "لا ترجع تصنيفات فارغة إلا إذا النص غير متعلق بالطعام فعلاً.",
    "الأسعار بالدينار العراقي (IQD) أرقام صحيحة.",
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

export function normalizeAiCatalog(rawData, { transcript }) {
  const categoriesRaw = Array.isArray(rawData?.categories) ? rawData.categories : [];
  const sourceCategories = categoriesRaw.length ? categoriesRaw : extractCategoriesFromTranscript(transcript);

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
    identity: normalizeAiIdentity(rawData),
  };
}

function localeSafeFallbackItemName(categoryName) {
  const ar = /[\u0600-\u06FF]/.test(categoryName);
  return ar ? `${categoryName} مميز` : `${categoryName} Special`;
}

export function normalizeAiIdentity(rawData) {
  const identity =
    rawData?.identity && typeof rawData.identity === "object" ? rawData.identity : {};
  const source = {
    ...(rawData && typeof rawData === "object" ? rawData : {}),
    ...identity,
  };

  const primaryColor = normalizeHexColor(readAlias(source, ["primaryColor", "primary_color"]));
  const secondaryColor = normalizeHexColor(readAlias(source, ["secondaryColor", "secondary_color"]));
  const accentColor = normalizeHexColor(readAlias(source, ["accentColor", "accent_color"]));
  const rawFont = readAlias(source, ["fontFamily", "font_family"]).toLowerCase();
  const fontFamily = ALLOWED_FONT_FAMILIES.has(rawFont) ? rawFont : "";

  return {
    primaryColor,
    secondaryColor,
    accentColor,
    fontFamily,
  };
}

export function mergeAiIdentityIntoSettings(settings, identity) {
  const base = settings && typeof settings === "object" ? settings : {};
  const nextIdentity = identity && typeof identity === "object" ? identity : {};
  return {
    ...base,
    ...(nextIdentity.primaryColor ? { primaryColor: nextIdentity.primaryColor } : {}),
    ...(nextIdentity.secondaryColor ? { secondaryColor: nextIdentity.secondaryColor } : {}),
    ...(nextIdentity.accentColor ? { accentColor: nextIdentity.accentColor } : {}),
    ...(nextIdentity.fontFamily ? { fontFamily: nextIdentity.fontFamily } : {}),
  };
}
