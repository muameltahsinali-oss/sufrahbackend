import { getToken } from "../auth";

function itemKey(name, category) {
  return `${String(category || "").trim().toLowerCase()}::${String(name || "").trim().toLowerCase()}`;
}

function collectItemsNeedingImages(catalog) {
  const rows = [];
  for (const category of catalog?.categories || []) {
    const categoryName = String(category?.name || "").trim();
    for (const item of category?.items || []) {
      const name = String(item?.name || "").trim();
      if (!name || item?.image) continue;
      rows.push({ name, category: categoryName });
    }
  }
  return rows;
}

export async function fetchPlaceholderImages(items) {
  const list = Array.isArray(items) ? items.filter((entry) => entry?.name) : [];
  if (!list.length) return [];

  const token = getToken();
  const headers = {
    Accept: "application/json",
    "Content-Type": "application/json",
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch("/api/ai/item-placeholders", {
    method: "POST",
    headers,
    body: JSON.stringify({ items: list }),
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message =
      payload && typeof payload === "object" && typeof payload.message === "string"
        ? payload.message
        : `Placeholder image lookup failed (${response.status}).`;
    throw new Error(message);
  }
  return Array.isArray(payload?.data) ? payload.data : [];
}

export async function enrichAiCatalogWithPlaceholderImages(catalog, { enabled = true } = {}) {
  if (!enabled || !catalog || !Array.isArray(catalog.categories)) return catalog;

  const pending = collectItemsNeedingImages(catalog);
  if (!pending.length) return catalog;

  let resolved = [];
  try {
    resolved = await fetchPlaceholderImages(pending);
  } catch {
    return catalog;
  }

  const imageByKey = new Map();
  for (const row of resolved) {
    const key = itemKey(row?.name, row?.category);
    if (key && row?.image) imageByKey.set(key, row.image);
  }

  const categories = catalog.categories.map((category) => {
    const categoryName = String(category?.name || "").trim();
    const items = (Array.isArray(category?.items) ? category.items : []).map((item) => {
      const name = String(item?.name || "").trim();
      if (!name || item?.image) return item;
      const image = imageByKey.get(itemKey(name, categoryName));
      return image ? { ...item, image } : item;
    });
    return { ...category, items };
  });

  return {
    ...catalog,
    categories,
    placeholderImageCount: resolved.filter((row) => row?.image).length,
  };
}
