import { menuApi } from "../../features/menu/menu.api";
import {
  beginPlaceholderImagesWork,
  endPlaceholderImagesWork,
} from "./placeholderImagesProgress";
import {
  isRefreshablePlaceholder,
  isSmartPlaceholderImagesEnabled,
  resolveMenuItemImageUnique,
} from "./placeholderImages.shared";

const API_BATCH_SIZE = 48;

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

async function fetchRemotePlaceholderMap(items, { trackProgress = true } = {}) {
  const map = new Map();
  if (!Array.isArray(items) || !items.length) return map;

  if (trackProgress) beginPlaceholderImagesWork();
  try {
    const chunks = [];
    for (let offset = 0; offset < items.length; offset += API_BATCH_SIZE) {
      chunks.push(items.slice(offset, offset + API_BATCH_SIZE));
    }

    const chunkResults = await Promise.all(
      chunks.map((chunk) =>
        menuApi.resolveItemPlaceholderImages(chunk).catch(() => []),
      ),
    );

    for (const rows of chunkResults) {
      for (const row of rows) {
        const name = String(row?.name || "").trim();
        const category = String(row?.category || "").trim();
        const image = String(row?.image || "").trim();
        if (!name || !image) continue;
        map.set(itemKey(name, category), image);
      }
    }
    return map;
  } finally {
    if (trackProgress) endPlaceholderImagesWork();
  }
}

function resolveImageForItem(name, categoryName, remoteMap, usedUrls) {
  const remote = remoteMap?.get(itemKey(name, categoryName));
  return resolveMenuItemImageUnique(
    { name, image: remote || "", imageUrl: remote || "" },
    categoryName,
    usedUrls,
  );
}

export async function enrichAiCatalogWithPlaceholderImages(
  catalog,
  { enabled = true, trackProgress = true } = {},
) {
  if (!isSmartPlaceholderImagesEnabled() || !enabled || !catalog || !Array.isArray(catalog.categories)) {
    return catalog;
  }

  const pending = collectItemsNeedingImages(catalog);
  const remoteMap = pending.length
    ? await fetchRemotePlaceholderMap(pending, { trackProgress })
    : new Map();

  const usedUrls = new Set();
  const categories = catalog.categories.map((category) => {
    const categoryName = String(category?.name || "").trim();
    const items = (Array.isArray(category?.items) ? category.items : []).map((item) => {
      const name = String(item?.name || "").trim();
      if (!name || item?.image) return item;
      const image = resolveImageForItem(name, categoryName, remoteMap, usedUrls);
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
    placeholderImageCount,
  };
}

/**
 * Attach or refresh placeholder images on menu items.
 * @param {number|string} menuId
 * @param {{ refreshStock?: boolean }} [options] — refreshStock replaces prior auto-assigned stock URLs
 * @returns {Promise<number>} count of items updated
 */
export async function backfillMenuPlaceholderImages(menuId, options = {}) {
  if (!isSmartPlaceholderImagesEnabled() || !menuId) return 0;
  const refreshStock = options.refreshStock !== false;
  const trackProgress = options.trackProgress !== false;

  const [categoriesJson, itemsJson] = await Promise.all([
    menuApi.getCategories(menuId),
    menuApi.getItems(menuId),
  ]);
  const categories = Array.isArray(categoriesJson?.data) ? categoriesJson.data : [];
  const items = Array.isArray(itemsJson?.data) ? itemsJson.data : [];
  const categoryById = new Map(categories.map((cat) => [Number(cat.id), cat]));

  const pending = items
    .map((item) => ({
      id: item.id,
      name: String(item?.name || "").trim(),
      category: String(categoryById.get(Number(item.category_id))?.name || "").trim(),
      image: String(item?.image || "").trim(),
    }))
    .filter((row) => {
      if (!row.name || !row.id) return false;
      if (!row.image) return true;
      return refreshStock && isRefreshablePlaceholder(row.image);
    });

  if (!pending.length) return 0;

  if (trackProgress) beginPlaceholderImagesWork();
  try {
    const remoteMap = await fetchRemotePlaceholderMap(
      pending.map((row) => ({ name: row.name, category: row.category })),
      { trackProgress: false },
    );

    let updated = 0;
    const usedUrls = new Set();
    for (const row of pending) {
      try {
        const image = resolveImageForItem(row.name, row.category, remoteMap, usedUrls);
        if (!image || image === row.image) continue;
        await menuApi.updateItem(menuId, row.id, { image });
        updated += 1;
      } catch {
        // keep going so one failed row does not block the rest
      }
    }
    return updated;
  } finally {
    if (trackProgress) endPlaceholderImagesWork();
  }
}
