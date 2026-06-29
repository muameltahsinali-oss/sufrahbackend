import {
  buildPlaceholderSearchQuery,
  isSmartPlaceholderImagesEnabled,
  resolveStaticPlaceholderImage,
  resolveUniqueStaticPlaceholder,
} from "./placeholderImages.shared";
import { isMenuSafeImageUrl } from "./placeholderImageModeration";

export {
  buildPlaceholderSearchQuery,
  resolveStaticPlaceholderImage,
  resolveUniqueStaticPlaceholder,
} from "./placeholderImages.shared";

const DEFAULT_GEMINI_MODEL = "gemini-2.5-flash";
const DEFAULT_GEMINI_BASE_URL = "https://generativelanguage.googleapis.com/v1beta";
const IMAGE_URL_RE =
  /https?:\/\/[^\s"'<>)\]]+\.(?:jpe?g|png|webp|gif)(?:\?[^\s"'<>)\]]*)?/gi;
const CDN_IMAGE_RE = /https?:\/\/images\.(?:pexels|unsplash)\.com\/[^\s"'<>)\]]+/gi;

function cleanText(value) {
  return String(value || "").replace(/\s+/g, " ").trim();
}

function stripCodeFence(raw) {
  const text = String(raw || "").trim();
  if (!text.startsWith("```")) return text;
  return text.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "").trim();
}

function extractGeminiText(payload) {
  const parts = payload?.candidates?.[0]?.content?.parts;
  if (!Array.isArray(parts)) return "";
  return parts
    .map((part) => (typeof part?.text === "string" ? part.text : ""))
    .join("\n")
    .trim();
}

function looksLikeImageUrl(url) {
  const raw = cleanText(url);
  if (!/^https:\/\//i.test(raw)) return false;
  if (/\.(?:jpe?g|png|webp|gif)(?:\?|$)/i.test(raw)) return true;
  if (/images\.(?:pexels|unsplash)\.com/i.test(raw)) return true;
  return false;
}

function extractUrlsFromText(text) {
  const found = new Set();
  for (const re of [CDN_IMAGE_RE, IMAGE_URL_RE]) {
    re.lastIndex = 0;
    for (const match of String(text || "").matchAll(re)) {
      const url = cleanText(match[0]).replace(/[),.;]+$/, "");
      if (looksLikeImageUrl(url)) found.add(url);
    }
  }
  return [...found];
}

function parseImageUrlsFromGeminiPayload(payload) {
  const text = stripCodeFence(extractGeminiText(payload));
  if (!text) return [];

  const urls = [];
  const seen = new Set();

  function push(url) {
    const raw = cleanText(url);
    if (!raw || seen.has(raw) || !looksLikeImageUrl(raw)) return;
    seen.add(raw);
    urls.push(raw);
  }

  try {
    const parsed = JSON.parse(text);
    push(parsed?.imageUrl || parsed?.url || parsed?.image);
    if (Array.isArray(parsed?.items)) {
      for (const row of parsed.items) {
        push(row?.imageUrl || row?.url || row?.image);
      }
    }
  } catch {
    // fall through to regex extraction
  }

  for (const url of extractUrlsFromText(text)) push(url);
  return urls;
}

async function verifyImageUrl(url, timeoutMs = 4000) {
  const raw = cleanText(url);
  if (!looksLikeImageUrl(raw)) return false;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(raw, {
      method: "HEAD",
      signal: controller.signal,
      redirect: "follow",
      cache: "no-store",
    });
    if (!res.ok) return false;
    const type = String(res.headers.get("content-type") || "").toLowerCase();
    return !type || type.startsWith("image/");
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

function isUrlAvailable(url, usedUrls) {
  const raw = cleanText(url);
  if (!raw) return false;
  if (usedUrls instanceof Set && usedUrls.has(raw)) return false;
  return true;
}

function buildModerationContext(options = {}, itemName = "", categoryName = "") {
  return {
    itemName: cleanText(itemName),
    categoryName: cleanText(categoryName),
    geminiApiKey: options.geminiApiKey || process.env.GEMINI_API_KEY,
    geminiModel: options.geminiModel || process.env.GEMINI_MODEL,
    geminiBaseUrl: options.geminiBaseUrl || process.env.GEMINI_BASE_URL,
    moderationEnabled: options.moderationEnabled ?? process.env.PLACEHOLDER_IMAGE_MODERATION,
  };
}

async function acceptRemoteImageCandidate(candidate, moderationContext) {
  if (!(await verifyImageUrl(candidate))) return false;
  if (!(await isMenuSafeImageUrl(candidate, moderationContext))) return false;
  return true;
}

async function searchPexels(query, apiKey, options = {}) {
  const q = cleanText(query);
  if (!q || !apiKey) return null;

  const usedUrls = options.usedUrls instanceof Set ? options.usedUrls : null;
  const perPage = Math.max(3, Math.min(Number(options.perPage) || 10, 15));
  const moderationContext = buildModerationContext(options, options.itemName, options.categoryName);

  const url = new URL("https://api.pexels.com/v1/search");
  url.searchParams.set("query", q);
  url.searchParams.set("per_page", String(perPage));
  url.searchParams.set("orientation", "square");

  try {
    const res = await fetch(url.toString(), {
      headers: { Authorization: apiKey },
      cache: "no-store",
    });
    if (!res.ok) return null;
    const json = await res.json().catch(() => null);
    const photos = Array.isArray(json?.photos) ? json.photos : [];
    for (const photo of photos) {
      const src = photo?.src;
      const candidate = src?.large || src?.large2x || src?.medium || src?.original || src?.small || null;
      if (!candidate || !isUrlAvailable(candidate, usedUrls)) continue;
      if (await acceptRemoteImageCandidate(candidate, moderationContext)) return candidate;
    }
    return null;
  } catch {
    return null;
  }
}

async function searchImageUrlWithGemini(itemName, categoryName, searchQuery, options = {}) {
  const apiKey = cleanText(options.geminiApiKey || process.env.GEMINI_API_KEY);
  if (!apiKey) return null;

  const usedUrls = options.usedUrls instanceof Set ? options.usedUrls : null;
  const model = cleanText(options.geminiModel || process.env.GEMINI_MODEL) || DEFAULT_GEMINI_MODEL;
  const baseUrl =
    cleanText(options.geminiBaseUrl || process.env.GEMINI_BASE_URL) || DEFAULT_GEMINI_BASE_URL;
  const normalizedBaseUrl = baseUrl.replace(/\/+$/, "");
  const endpoint = `${normalizedBaseUrl}/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const name = cleanText(itemName);
  const category = cleanText(categoryName);
  const hint = cleanText(searchQuery);
  const avoidList =
    usedUrls && usedUrls.size
      ? `Do NOT reuse these URLs already assigned in this menu: ${[...usedUrls].slice(0, 12).join(", ")}`
      : "";

  const prompt = [
    `Find a real publicly accessible direct image URL for a restaurant menu photo.`,
    `Item: "${name}"${category ? ` | Category: "${category}"` : ""}`,
    `Search hint: ${hint || name}`,
    "The photo must show the specific dish — not a generic restaurant table scene.",
    "Must NOT contain alcohol, wine, beer, spirits, cocktails, pork, bacon, or ham.",
    "Prefer halal-friendly food/drink photos suitable for Iraqi restaurant menus.",
    "Use Google Search and prefer Pexels or Unsplash CDN links (images.pexels.com / images.unsplash.com).",
    avoidList,
    "Return ONLY strict JSON, no markdown:",
    '{"imageUrl":"https://..."}',
    "The URL must be a direct image link that loads in an <img> tag.",
    'If no verified URL is found, return {"imageUrl":""}.',
  ]
    .filter(Boolean)
    .join("\n");

  const moderationContext = buildModerationContext(options, name, category);

  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        tools: [{ google_search: {} }],
        generationConfig: {
          temperature: 0.1,
          maxOutputTokens: 512,
        },
      }),
      cache: "no-store",
    });
    const json = await res.json().catch(() => null);
    if (!res.ok) return null;

    for (const candidate of parseImageUrlsFromGeminiPayload(json)) {
      if (!isUrlAvailable(candidate, usedUrls)) continue;
      if (await acceptRemoteImageCandidate(candidate, moderationContext)) return candidate;
    }

    const chunks = json?.candidates?.[0]?.groundingMetadata?.groundingChunks;
    if (Array.isArray(chunks)) {
      for (const chunk of chunks) {
        const uri = cleanText(chunk?.web?.uri);
        if (!uri) continue;
        for (const url of extractUrlsFromText(uri)) {
          if (!isUrlAvailable(url, usedUrls)) continue;
          if (await acceptRemoteImageCandidate(url, moderationContext)) return url;
        }
      }
    }
    return null;
  } catch {
    return null;
  }
}

function claimUniqueImage(candidate, itemName, categoryName, usedUrls) {
  const used = usedUrls instanceof Set ? usedUrls : new Set();
  const raw = cleanText(candidate);
  if (raw && !used.has(raw)) {
    used.add(raw);
    return raw;
  }
  return resolveUniqueStaticPlaceholder(itemName, categoryName, used);
}

let usedUrlClaimQueue = Promise.resolve();

function withUsedUrlClaimLock(task) {
  const run = usedUrlClaimQueue.then(() => task());
  usedUrlClaimQueue = run.catch(() => {});
  return run;
}

function dedupeBatchResults(rows) {
  const usedUrls = new Set();
  return rows.map((row) => {
    const name = cleanText(row?.name);
    const category = cleanText(row?.category);
    let image = cleanText(row?.image);
    if (!image || usedUrls.has(image)) {
      image = resolveUniqueStaticPlaceholder(name, category, usedUrls);
    } else {
      usedUrls.add(image);
    }
    return { ...row, image };
  });
}

export async function resolvePlaceholderImage(itemName, categoryName = "", options = {}) {
  const usedUrls = options.usedUrls instanceof Set ? options.usedUrls : new Set();
  const query = buildPlaceholderSearchQuery(itemName, categoryName);

  const pexelsKey = cleanText(options.pexelsApiKey || process.env.PEXELS_API_KEY);
  if (pexelsKey) {
    const pexelsUrl = await searchPexels(query, pexelsKey, {
      usedUrls,
      perPage: options.pexelsPerPage,
      itemName,
      categoryName,
      ...options,
    });
    if (pexelsUrl) return claimUniqueImage(pexelsUrl, itemName, categoryName, usedUrls);
  }

  const geminiUrl = await searchImageUrlWithGemini(itemName, categoryName, query, {
    ...options,
    usedUrls,
  });
  if (geminiUrl) return claimUniqueImage(geminiUrl, itemName, categoryName, usedUrls);

  return resolveUniqueStaticPlaceholder(itemName, categoryName, usedUrls);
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
  if (!isSmartPlaceholderImagesEnabled()) return [];

  const list = Array.isArray(items) ? items : [];
  const cache = new Map();
  const usedUrls = options.usedUrls instanceof Set ? options.usedUrls : new Set();
  const pexelsKey = cleanText(options.pexelsApiKey || process.env.PEXELS_API_KEY);
  const geminiKey = cleanText(options.geminiApiKey || process.env.GEMINI_API_KEY);
  const hasRemoteProviders = Boolean(pexelsKey || geminiKey);
  const concurrency = hasRemoteProviders
    ? Math.max(1, Math.min(Number(options.concurrency) || 3, 4))
    : 1;

  const results = await mapWithConcurrency(list, concurrency, async (entry) => {
    return withUsedUrlClaimLock(async () => {
      const name = cleanText(entry?.name);
      const category = cleanText(entry?.category);
      const key = `${category.toLowerCase()}::${name.toLowerCase()}`;
      if (!name) {
        const image = resolveUniqueStaticPlaceholder(name, category, usedUrls);
        return { name, category, image, source: "stock" };
      }
      if (cache.has(key)) {
        const cached = cache.get(key);
        return { name, category, image: cached.image, source: cached.source };
      }

      const query = buildPlaceholderSearchQuery(name, category);
      let image = null;
      let source = "stock";

      if (pexelsKey) {
        const pexelsUrl = await searchPexels(query, pexelsKey, {
          usedUrls,
          perPage: options.pexelsPerPage,
          itemName: name,
          categoryName: category,
          ...options,
        });
        if (pexelsUrl) {
          image = pexelsUrl;
          source = "pexels";
        }
      }

      if (!image && geminiKey) {
        const geminiUrl = await searchImageUrlWithGemini(name, category, query, {
          ...options,
          usedUrls,
        });
        if (geminiUrl) {
          image = geminiUrl;
          source = "gemini";
        }
      }

      if (!image) {
        image = resolveUniqueStaticPlaceholder(name, category, usedUrls);
        source = "stock";
      } else {
        image = claimUniqueImage(image, name, category, usedUrls);
      }

      const row = { name, category, image, source };
      cache.set(key, row);
      return row;
    });
  });

  return dedupeBatchResults(results);
}
