/** Pure menu/category name matching helpers (no API imports). */

export function normalizeLookupText(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670]/g, "")
    .replace(/\s+/g, " ");
}

export function normalizeItemRow(item) {
  return {
    id: item.id,
    name: item.name,
    price: item.price,
    available: item.available,
    category_id: item.category_id,
    description: item.description || "",
  };
}

export function searchItemsInList(items, query, options = {}) {
  const q = normalizeLookupText(query);
  const onlyUnavailable = Boolean(options.only_unavailable);

  let list = items || [];
  if (onlyUnavailable) {
    list = list.filter((item) => item.available === false);
  }

  if (!q) {
    return list.slice(0, 40).map(normalizeItemRow);
  }

  return list
    .filter((item) => {
      const name = normalizeLookupText(item.name);
      const desc = normalizeLookupText(item.description);
      return name.includes(q) || desc.includes(q);
    })
    .slice(0, 40)
    .map(normalizeItemRow);
}

export function resolveCategoryId(categories, categoryName) {
  const name = normalizeLookupText(categoryName);
  if (!name) return null;
  const list = categories || [];

  const exact = list.find((c) => normalizeLookupText(c.name) === name);
  if (exact?.id) return exact.id;

  const partial = list.find((c) => {
    const catName = normalizeLookupText(c.name);
    return catName.includes(name) || name.includes(catName);
  });
  return partial?.id ?? null;
}

export function resolveCategoryById(categories, categoryId) {
  if (!categoryId) return null;
  return (categories || []).find((c) => String(c.id) === String(categoryId)) ?? null;
}

export function resolveItemId(items, query) {
  const q = normalizeLookupText(query);
  if (!q) return null;
  const list = items || [];

  const exact = list.find((item) => normalizeLookupText(item.name) === q);
  if (exact?.id) return exact.id;

  const partial = list.filter((item) => normalizeLookupText(item.name).includes(q));
  if (partial.length === 1) return partial[0].id;
  return null;
}

export function pickDefaultCategoryId(categories) {
  const list = categories || [];
  if (list.length === 1) return list[0].id ?? null;
  return null;
}

export function countItemsInCategory(items, categoryId) {
  if (!categoryId) return 0;
  return (items || []).filter((item) => String(item.category_id) === String(categoryId)).length;
}

export const MAX_CATEGORIES_IN_CONTEXT = 40;

export function sliceCategoriesForContext(categories) {
  const list = Array.isArray(categories) ? categories : [];
  if (list.length <= MAX_CATEGORIES_IN_CONTEXT) return list;
  return list.slice(0, MAX_CATEGORIES_IN_CONTEXT);
}
