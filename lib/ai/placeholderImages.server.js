import {
  buildPlaceholderSearchQuery,
  detectProductType,
  resolveStaticPlaceholderImage,
} from "./placeholderImages.shared";

export {
  buildPlaceholderSearchQuery,
  resolveStaticPlaceholderImage,
} from "./placeholderImages.shared";

async function searchPexels(query, apiKey) {
  const q = String(query || "").replace(/\s+/g, " ").trim();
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
  const type = detectProductType(itemName, categoryName);
  if (type !== "generic") {
    return resolveStaticPlaceholderImage(itemName, categoryName);
  }
  const apiKey = String(options.pexelsApiKey || process.env.PEXELS_API_KEY || "").trim();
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
    const name = String(entry?.name || "").replace(/\s+/g, " ").trim();
    const category = String(entry?.category || "").replace(/\s+/g, " ").trim();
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
