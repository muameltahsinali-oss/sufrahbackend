import { getToken } from "../auth";
import { menuApi } from "../../features/menu/menu.api";
import { resolveStaticPlaceholderImage } from "./placeholderImages.shared";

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

function resolveImageForItem(name, categoryName, imageByKey) {
  const key = itemKey(name, categoryName);
  return imageByKey.get(key) || resolveStaticPlaceholderImage(name, categoryName);
}

export async function enrichAiCatalogWithPlaceholderImages(catalog, { enabled = true } = {}) {
  if (!enabled || !catalog || !Array.isArray(catalog.categories)) return catalog;

  const pending = collectItemsNeedingImages(catalog);
  if (!pending.length) return catalog;

  const imageByKey = new Map();
  let resolvedCount = 0;

  try {
    const resolved = await fetchPlaceholderImages(pending);
    for (const row of resolved) {
      const key = itemKey(row?.name, row?.category);
      if (key && row?.image) {
        imageByKey.set(key, row.image);
        resolvedCount += 1;
      }
    }
  } catch {
    // API unavailable — static fallbacks below still run for every item.
  }

  const categories = catalog.categories.map((category) => {
    const categoryName = String(category?.name || "").trim();
    const items = (Array.isArray(category?.items) ? category.items : []).map((item) => {
      const name = String(item?.name || "").trim();
      if (!name || item?.image) return item;
      const image = resolveImageForItem(name, categoryName, imageByKey);
      return image ? { ...item, image } : item;
    });
    return { ...category, items };
  });

  const placeholderImageCount = categories.reduce((count, category) => {
    const items = Array.isArray(category?.items) ? category.items : [];
    return count + items.filter((item) => String(item?.image || "").trim()).length;
  }, 0);

  return {
    ...catalog,
    categories,
    placeholderImageCount: Math.max(placeholderImageCount, resolvedCount),
  };
}

/**
 * Attach placeholder images to existing menu items that have no image.
 * @returns {Promise<number>} count of items updated
 */
export async function backfillMenuPlaceholderImages(menuId) {
  if (!menuId) return 0;

  const [categoriesJson, itemsJson] = await Promise.all([
    menuApi.getCategories(menuId),
    menuApi.getItems(menuId),
  ]);
  const categories = Array.isArray(categoriesJson?.data) ? categoriesJson.data : [];
  const items = Array.isArray(itemsJson?.data) ? itemsJson.data : [];
  const categoryById = new Map(categories.map((cat) => [Number(cat.id), cat]));

  const pending = items
    .filter((item) => !String(item?.image || "").trim())
    .map((item) => ({
      id: item.id,
      name: String(item?.name || "").trim(),
      category: String(categoryById.get(Number(item.category_id))?.name || "").trim(),
    }))
    .filter((row) => row.name && row.id);

  if (!pending.length) return 0;

  const imageByKey = new Map();
  try {
    const resolved = await fetchPlaceholderImages(
      pending.map(({ name, category }) => ({ name, category })),
    );
    for (const row of resolved) {
      const key = itemKey(row?.name, row?.category);
      if (key && row?.image) imageByKey.set(key, row.image);
    }
  } catch {
    // static fallbacks below
  }

  let updated = 0;
  for (const row of pending) {
    const image = resolveImageForItem(row.name, row.category, imageByKey);
    if (!image) continue;
    await menuApi.updateItem(menuId, row.id, { image });
    updated += 1;
  }
  return updated;
}
