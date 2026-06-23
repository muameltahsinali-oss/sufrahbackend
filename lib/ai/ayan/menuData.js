import { buildApiUrl } from "../../api/config";
import {
  countItemsInCategory,
  MAX_CATEGORIES_IN_CONTEXT,
  normalizeLookupText,
  pickDefaultCategoryId,
  resolveCategoryById,
  resolveCategoryId,
  resolveItemId,
  searchItemsInList,
  sliceCategoriesForContext,
} from "./menuLookup";

export {
  countItemsInCategory,
  MAX_CATEGORIES_IN_CONTEXT,
  normalizeLookupText,
  pickDefaultCategoryId,
  resolveCategoryById,
  resolveCategoryId,
  resolveItemId,
  searchItemsInList,
  sliceCategoriesForContext,
};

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
