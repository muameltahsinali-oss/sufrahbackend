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

const SIZE_VARIANT_DEFS = [
  { key: "small", order: 0, labels: ["small", "sm", "s", "صغير", "صغيرة", "صغيره"] },
  { key: "medium", order: 1, labels: ["medium", "med", "m", "وسط", "متوسط", "وسطى"] },
  { key: "large", order: 2, labels: ["large", "lg", "l", "كبير", "كبيرة", "كبيره"] },
  { key: "family", order: 3, labels: ["family", "xl", "xxl", "عائلي", "عائلية", "عائليه"] },
];

const VARIANT_DISPLAY = {
  small: { en: "Small", ar: "صغير" },
  medium: { en: "Medium", ar: "وسط" },
  large: { en: "Large", ar: "كبير" },
  family: { en: "Family", ar: "عائلي" },
};

function escapeRegExp(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function slugifyVariantValue(value) {
  const slug = cleanText(value)
    .toLowerCase()
    .replace(/[^\w\u0600-\u06FF]+/g, "_")
    .replace(/^_+|_+$/g, "");
  return slug || "variant";
}

function isArabicText(...parts) {
  return /[\u0600-\u06FF]/.test(parts.join(" "));
}

function variantDisplayName(key, fallback, isAr) {
  const localized = VARIANT_DISPLAY[key]?.[isAr ? "ar" : "en"];
  return localized || cleanText(fallback) || key;
}

function extractSizeVariant(itemName) {
  const name = cleanText(itemName);
  if (!name) return null;

  for (const def of SIZE_VARIANT_DEFS) {
    for (const label of def.labels) {
      const token = escapeRegExp(label);
      const suffix = new RegExp(`^(.+?)\\s*[-–—]?\\s*${token}$`, "i");
      const suffixMatch = name.match(suffix);
      if (suffixMatch?.[1] && cleanText(suffixMatch[1]).length >= 2) {
        return {
          baseName: cleanText(suffixMatch[1]),
          variantKey: def.key,
          variantLabel: label,
          originalName: name,
        };
      }

      const prefix = new RegExp(`^${token}\\s*[-–—]?\\s*(.+)$`, "i");
      const prefixMatch = name.match(prefix);
      if (prefixMatch?.[1] && cleanText(prefixMatch[1]).length >= 2) {
        return {
          baseName: cleanText(prefixMatch[1]),
          variantKey: def.key,
          variantLabel: label,
          originalName: name,
        };
      }
    }
  }

  return null;
}

function buildVariantOptionGroup(variants, { isAr, groupName, basePrice }) {
  const prices = variants.map((variant) => variant.price);
  const resolvedBase = Number.isFinite(basePrice) ? basePrice : Math.min(...prices);
  const resolvedGroupName = cleanText(groupName) || (isAr ? "الحجم" : "Size");

  return {
    name: resolvedGroupName,
    kind: "option",
    pricing_mode: "variant",
    required: true,
    min_select: 1,
    max_select: 1,
    sort_order: 0,
    options: variants
      .slice()
      .sort((a, b) => (a.order ?? 99) - (b.order ?? 99))
      .map((variant, index) => ({
        name: variantDisplayName(variant.key, variant.label, isAr),
        value: variant.key || slugifyVariantValue(variant.label),
        price_delta: Math.max(0, Number(variant.price) || 0),
        available: true,
        sort_order: index,
      })),
  };
}

function normalizeVariantEntries(variantsRaw, item, ctx) {
  return variantsRaw
    .map((variant, index) => {
      const label = cleanText(variant?.name);
      if (!label) return null;
      const parsed = extractSizeVariant(label);
      const priceBefore = Number(variant?.price ?? item?.price);
      const price = normalizePrice(variant?.price ?? item?.price, {
        itemName: cleanText(item?.name),
        categoryName: ctx.categoryName,
        transcript: ctx.transcript,
      });
      const estimated =
        !Number.isFinite(priceBefore) || priceBefore <= 0 || variant?.estimated === true || item?.estimated === true;
      const def = SIZE_VARIANT_DEFS.find((entry) => entry.key === (parsed?.variantKey || slugifyVariantValue(label)));
      return {
        key: parsed?.variantKey || slugifyVariantValue(label),
        label,
        price,
        estimated,
        order: def?.order ?? 50 + index,
      };
    })
    .filter(Boolean);
}

function normalizeExplicitOptionGroups(item, ctx) {
  const itemName = cleanText(item?.name);
  if (!itemName || !Array.isArray(item?.option_groups) || !item.option_groups.length) return null;

  const groupedVariants = item.option_groups
    .map((group) => ({
      groupName: cleanText(group?.name),
      variants: normalizeVariantEntries(Array.isArray(group?.options) ? group.options : [], item, ctx),
    }))
    .filter((group) => group.variants.length >= 2);

  if (!groupedVariants.length) return null;

  const absolutePrices = groupedVariants.flatMap((group) => group.variants.map((variant) => variant.price));
  const itemPrice = Number(item?.price);
  const basePrice = absolutePrices.length
    ? Math.min(...absolutePrices, Number.isFinite(itemPrice) && itemPrice > 0 ? itemPrice : Infinity)
    : normalizePrice(item?.price, { itemName, categoryName: ctx.categoryName, transcript: ctx.transcript });

  const optionGroups = groupedVariants.map((group, groupIndex) => ({
    ...buildVariantOptionGroup(group.variants, {
      isAr: ctx.isAr,
      groupName: group.groupName,
      basePrice,
    }),
    sort_order: groupIndex,
  }));

  return {
    name: itemName,
    price: basePrice,
    estimated: groupedVariants.some((group) => group.variants.some((variant) => variant.estimated)) || Boolean(item?.estimated),
    optionGroups,
  };
}

function normalizeExplicitVariants(item, ctx) {
  const itemName = cleanText(item?.name);
  if (!itemName) return null;

  if (Array.isArray(item?.variants) && item.variants.length >= 2) {
    const variants = normalizeVariantEntries(item.variants, item, ctx);
    if (variants.length < 2) return null;
    const basePrice = Math.min(...variants.map((variant) => variant.price));
    return {
      name: itemName,
      price: basePrice,
      estimated: variants.some((variant) => variant.estimated),
      optionGroups: [buildVariantOptionGroup(variants, { isAr: ctx.isAr })],
    };
  }

  return normalizeExplicitOptionGroups(item, ctx);
}

function collapseSizeVariants(items, ctx) {
  const grouped = new Map();
  const standalone = [];

  for (const item of items) {
    if (Array.isArray(item?.optionGroups) && item.optionGroups.length) {
      standalone.push(item);
      continue;
    }

    const parsed = extractSizeVariant(item.name);
    if (!parsed) {
      standalone.push(item);
      continue;
    }

    const key = parsed.baseName.toLowerCase();
    if (!grouped.has(key)) {
      grouped.set(key, { baseName: parsed.baseName, variants: [] });
    }
    const def = SIZE_VARIANT_DEFS.find((entry) => entry.key === parsed.variantKey);
    grouped.get(key).variants.push({
      key: parsed.variantKey,
      label: parsed.variantLabel,
      price: item.price,
      estimated: item.estimated,
      order: def?.order ?? 99,
      originalName: parsed.originalName,
    });
  }

  const merged = [...standalone];

  for (const group of grouped.values()) {
    if (group.variants.length < 2) {
      const only = group.variants[0];
      merged.push({
        name: only?.originalName || group.baseName,
        price: only?.price ?? 0,
        estimated: Boolean(only?.estimated),
      });
      continue;
    }

    const basePrice = Math.min(...group.variants.map((variant) => variant.price));
    merged.push({
      name: group.baseName,
      price: basePrice,
      estimated: group.variants.some((variant) => variant.estimated),
      optionGroups: [buildVariantOptionGroup(group.variants, { isAr: ctx.isAr })],
    });
  }

  return merged;
}

function normalizeAiItem(item, ctx) {
  const explicit = normalizeExplicitVariants(item, ctx);
  if (explicit) return explicit;

  const itemName = cleanText(item?.name);
  if (!itemName) return null;

  const priceBefore = Number(item?.price);
  const price = normalizePrice(item?.price, {
    itemName,
    categoryName: ctx.categoryName,
    transcript: ctx.transcript,
  });
  const estimated = !Number.isFinite(priceBefore) || priceBefore <= 0 || item?.estimated === true;
  return { name: itemName, price, estimated };
}

export function buildAiItemCreatePayload(item) {
  const payload = {
    name: String(item?.name || "").trim(),
    price: Number(item?.price),
    available: true,
  };
  const image = String(item?.image || "").trim();
  if (image) payload.image = image;
  if (Array.isArray(item?.optionGroups) && item.optionGroups.length) {
    payload.option_groups = item.optionGroups;
  }
  return payload;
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
    "Return strict JSON only with: menu_name_suggestion, categories[{name,items[{name,price,variants?}]}].",
    "If one dish has sizes/types (small, medium, large, family), return ONE item with a variants array — do NOT create separate items per size.",
    "Example: {name:'Burger', price:8000, variants:[{name:'Small',price:8000},{name:'Large',price:10000}]}.",
    "Never return empty categories unless input is truly unrelated to food.",
    "Prices are in Iraqi Dinar (IQD), whole numbers.",
  ].join(" ");
  const instructionAr = [
    "فسر وصف المطعم حتى لو كان عام أو غير دقيق.",
    "استنتج التصنيفات والأصناف من النمط العام للمطعم.",
    "إذا السعر غير مذكور قدّر سعر منطقي.",
    "أرجع JSON فقط بالشكل: menu_name_suggestion و categories[{name,items[{name,price,variants?}]}].",
    "إذا الوجبة بيها أحجام أو أنواع (صغير، وسط، كبير، عائلي) أرجع صنف واحد مع variants — لا تنشئ أصناف منفصلة لكل حجم.",
    "مثال: {name:'برجر', price:8000, variants:[{name:'صغير',price:8000},{name:'كبير',price:10000}]}.",
    "لا ترجع تصنيفات فارغة إلا إذا النص غير متعلق بالطعام فعلاً.",
    "الأسعار بالدينار العراقي (IQD) أرقام صحيحة.",
  ].join(" ");

  const instructionKu = [
    "وەسفی مینیوی چێشتخانە لە دەقی گشتی یان ناڕوون بگەڕێ.",
    "پۆل و خواردنەکان لە شێوازی گشتی چێشتخانە دەستنیشان بکە.",
    "ئەگەر نرخ نەبوو، نرخێکی گونجاو خەمڵێنە.",
    "تەنها JSON بگەڕێنەوە: menu_name_suggestion و categories[{name,items[{name,price,variants?}]}].",
    "نرخەکان بە دیناری عێراقی (IQD) و ژمارەی تەواو.",
  ].join(" ");

  const retryHint = retry
    ? locale === "ar"
      ? "محاولة ثانية: وسّع الاستنتاج أكثر واملأ الأسعار التقديرية للصنف الناقص."
      : locale === "ku"
        ? "هەوڵی دووەم: زیاتر خەمڵاندن بکە و نرخی کەم بوو پڕ بکەرەوە."
      : "Second attempt: broaden inference and fill missing prices with reasonable estimates."
    : "";

  const instruction =
    locale === "ar" ? instructionAr : locale === "ku" ? instructionKu : instructionEn;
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

export function normalizeAiCatalog(rawData, { transcript, locale }) {
  const categoriesRaw = Array.isArray(rawData?.categories) ? rawData.categories : [];
  const sourceCategories = categoriesRaw.length ? categoriesRaw : extractCategoriesFromTranscript(transcript);
  const isAr = locale === "ar" || locale === "ku" || isArabicText(transcript, rawData?.menu_name_suggestion);

  let estimatedCount = 0;
  const categories = sourceCategories
    .map((category) => {
      const categoryName = cleanText(category?.name);
      if (!categoryName) return null;

      const itemCtx = { categoryName, transcript, isAr };
      const rawItems = (Array.isArray(category?.items) ? category.items : [])
        .map((item) => normalizeAiItem(item, itemCtx))
        .filter(Boolean);
      const items = collapseSizeVariants(rawItems, itemCtx).map((item) => {
        if (item.estimated) estimatedCount += 1;
        return item;
      });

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
