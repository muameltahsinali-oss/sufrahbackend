import { buildApiUrl } from "../../api/config";

export async function apiFetch(token, path) {
  const res = await fetch(buildApiUrl(path), {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/json",
    },
    cache: "no-store",
  });
  const json = await res.json().catch(() => null);
  if (!res.ok) return null;
  return json?.data ?? json;
}

export async function fetchMenuItems(token, menuId) {
  const raw = await apiFetch(token, `/menus/${menuId}/items`);
  return Array.isArray(raw) ? raw : raw?.items ?? [];
}

export async function fetchMenuCategories(token, menuId) {
  const raw = await apiFetch(token, `/menus/${menuId}/categories`);
  return Array.isArray(raw) ? raw : raw?.categories ?? [];
}

export async function fetchMenuRecord(token, menuId) {
  return apiFetch(token, `/menus/${menuId}`);
}

export function searchItemsInList(items, query, options = {}) {
  const q = String(query || "").trim().toLowerCase();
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
      const name = String(item.name || "").toLowerCase();
      const desc = String(item.description || "").toLowerCase();
      return name.includes(q) || desc.includes(q);
    })
    .slice(0, 40)
    .map(normalizeItemRow);
}

function normalizeItemRow(item) {
  return {
    id: item.id,
    name: item.name,
    price: item.price,
    available: item.available,
    category_id: item.category_id,
    description: item.description || "",
  };
}

export function resolveCategoryId(categories, categoryName) {
  const name = String(categoryName || "").trim().toLowerCase();
  if (!name) return null;
  const match = (categories || []).find((c) => String(c.name || "").toLowerCase() === name);
  return match?.id ?? null;
}
