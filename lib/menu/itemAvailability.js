/**
 * Normalize menu item availability from API / legacy shapes.
 * Items are available unless explicitly marked unavailable.
 */
export function isItemAvailable(item) {
  if (!item || typeof item !== "object") return false;
  if (item.available === false) return false;
  if (item.is_available === false) return false;
  if (item.isAvailable === false) return false;
  const availability = String(item.availability ?? "").trim().toLowerCase();
  if (availability === "unavailable" || availability === "out_of_stock") return false;
  return true;
}

export function normalizePublicMenuItem(item) {
  if (!item || typeof item !== "object") return item;
  return {
    ...item,
    available: isItemAvailable(item),
  };
}

export function normalizePublicMenuCategories(categories) {
  if (!Array.isArray(categories)) return [];
  return categories.map((category) => ({
    ...category,
    items: Array.isArray(category?.items)
      ? category.items.map((item) => normalizePublicMenuItem(item))
      : [],
  }));
}
