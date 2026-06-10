import { menuApi } from "../../features/menu/menu.api";
import {
  isStockPlaceholderImage,
  resolveStaticPlaceholderImage,
} from "./placeholderImages.shared";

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

function resolveImageForItem(name, categoryName) {
  return resolveStaticPlaceholderImage(name, categoryName);
}

export async function enrichAiCatalogWithPlaceholderImages(catalog, { enabled = true } = {}) {
  if (!enabled || !catalog || !Array.isArray(catalog.categories)) return catalog;

  const pending = collectItemsNeedingImages(catalog);
  if (!pending.length) return catalog;

  const categories = catalog.categories.map((category) => {
    const categoryName = String(category?.name || "").trim();
    const items = (Array.isArray(category?.items) ? category.items : []).map((item) => {
      const name = String(item?.name || "").trim();
      if (!name || item?.image) return item;
      const image = resolveImageForItem(name, categoryName);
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
  if (!menuId) return 0;
  const refreshStock = options.refreshStock !== false;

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
      return refreshStock && isStockPlaceholderImage(row.image);
    });

  if (!pending.length) return 0;

  let updated = 0;
  for (const row of pending) {
    try {
      const image = resolveImageForItem(row.name, row.category);
      if (!image || image === row.image) continue;
      await menuApi.updateItem(menuId, row.id, { image });
      updated += 1;
    } catch {
      // keep going so one failed row does not block the rest
    }
  }
  return updated;
}
