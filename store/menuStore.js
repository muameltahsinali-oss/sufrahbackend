import { create } from "zustand";
import { menuApi } from "../features/menu/menu.api";
import { readStoredAssetRef, resolveAssetUrl, toStoredAssetRef } from "../lib/api/assetUrl";
import { resolveMenuItemsImages } from "../lib/ai/placeholderImages.shared";
import { compactTranslationsForApi } from "../lib/menu/translationsEditor.js";
import { normalizeOptionGroupsForApi } from "../lib/menu/optionGroups.js";
import { getActiveMenuId } from "../lib/store/activeMenuBridge";

const PUBLISHED_MENU_KEY = "safrah_published_menu_v1";

function getActiveMenuIdFromContext() {
  const id = getActiveMenuId();
  return id ? String(id) : "";
}

function normalizeCategoryName(name) {
  return String(name ?? "").trim();
}

function normalizeStoredImageRef(input) {
  const raw = String(input ?? "").trim();
  if (!raw) return "";
  return toStoredAssetRef(raw) || raw;
}

function mapCategoryFromApi(c) {
  const image = readStoredAssetRef(c?.image) || String(c?.image ?? "").trim();
  return {
    id: String(c.id),
    name: String(c.name),
    translations: c.translations ?? null,
    image,
    imageUrl: resolveAssetUrl(image),
  };
}

function mapItemFromApi(it) {
  const image = readStoredAssetRef(it?.image) || String(it?.image ?? "").trim();
  return {
    id: String(it.id),
    categoryId: String(it.category_id),
    name: String(it.name),
    description: String(it.description ?? ""),
    contents: String(it.contents ?? ""),
    price: Number(it.price),
    compareAtPrice:
      it.compare_at_price === null || it.compare_at_price === undefined || it.compare_at_price === ""
        ? null
        : Number(it.compare_at_price),
    image,
    imageUrl: resolveAssetUrl(image),
    available: Boolean(it.available),
    translations: it.translations ?? null,
    optionGroups: Array.isArray(it.option_groups) ? it.option_groups : [],
  };
}

function normalizeItemInput(input) {
  const name = String(input?.name ?? "").trim();
  const description = String(input?.description ?? "").trim();
  const contents = String(input?.contents ?? "").trim();
  const priceNum = typeof input?.price === "number" ? input.price : Number(input?.price);
  const categoryId = String(input?.categoryId ?? "");
  const imageUrl = String(input?.imageUrl ?? "").trim();
  const available = Boolean(input?.available);
  const compareAtNum =
    input?.compareAtPrice === null || input?.compareAtPrice === ""
      ? null
      : typeof input?.compareAtPrice === "number"
        ? input.compareAtPrice
        : Number(input?.compareAtPrice);
  const compareAtPrice = Number.isFinite(compareAtNum) && compareAtNum > 0 ? compareAtNum : null;
  const optionGroups = normalizeOptionGroupsForApi(input?.optionGroups);
  const translations = input?.translations && typeof input.translations === "object" ? input.translations : null;
  return { name, description, contents, price: priceNum, compareAtPrice, categoryId, imageUrl, available, optionGroups, translations };
}

export const useMenuStore = create((set, get) => ({
  categories: [],
  items: [],
  loading: false,
  error: "",
  hydrated: false,
  lastPublishedAt: null,

  clearError: () => set({ error: "" }),

  resetSession: () =>
    set({
      categories: [],
      items: [],
      loading: false,
      error: "",
      hydrated: false,
      lastPublishedAt: null,
    }),

  ensureLoaded: async () => {
    if (get().hydrated || get().loading) return;
    await get().fetchMenu();
  },

  fetchMenu: async () => {
    set({ loading: true, error: "" });
    try {
      const menuId = getActiveMenuIdFromContext();
      if (!menuId) {
        set({ error: "Select an active menu first.", hydrated: true });
        return;
      }
      const [catsRes, itemsRes, menuRes] = await Promise.all([
        menuApi.getCategories(menuId),
        menuApi.getItems(menuId),
        menuApi.getMenu(menuId),
      ]);

      const categories = (catsRes?.data ?? []).map(mapCategoryFromApi);
      const categoryNameById = new Map(categories.map((c) => [c.id, c.name]));

      const itemsRaw = (itemsRes?.data ?? []).map(mapItemFromApi);
      const menuSettings =
        menuRes?.data?.settings && typeof menuRes.data.settings === "object"
          ? menuRes.data.settings
          : {};
      const logoRef = readStoredAssetRef(menuSettings.logo) || String(menuSettings.logo ?? "").trim();
      const logoUrl = resolveAssetUrl(logoRef) || logoRef;

      const items = resolveMenuItemsImages(
        itemsRaw,
        (item) => categoryNameById.get(String(item.categoryId)) || "",
        { logoUrl },
      );

      set({ categories, items, hydrated: true });
    } catch (e) {
      set({
        error: e?.message || "Failed to load menu.",
      });
    } finally {
      set({ loading: false });
    }
  },

  addCategory: async (name, imageUrl = null, translations = null) => {
    const trimmed = normalizeCategoryName(name);
    if (!trimmed) return null;
    set({ error: "" });
    try {
      const menuId = getActiveMenuIdFromContext();
      if (!menuId) throw new Error("Select an active menu first.");
      const res = await menuApi.createCategory(menuId, {
        name: trimmed,
        image: imageUrl || null,
        translations: compactTranslationsForApi(translations),
      });
      const c = res?.data;
      if (!c) return null;
      const next = {
        id: String(c.id),
        name: String(c.name),
        translations: c.translations ?? null,
        imageUrl: resolveAssetUrl(c.image),
      };
      set((s) => ({ categories: [next, ...s.categories] }));
      return next.id;
    } catch (e) {
      set({ error: e?.message || "Failed to create category." });
      return null;
    }
  },

  editCategory: async (id, name, imageUrl = null, translations = null) => {
    const trimmed = normalizeCategoryName(name);
    if (!id || !trimmed) return;
    set({ error: "" });
    try {
      const menuId = getActiveMenuIdFromContext();
      if (!menuId) throw new Error("Select an active menu first.");
      const storedRef = normalizeStoredImageRef(imageUrl);
      const payload = {
        name: trimmed,
        image: storedRef || null,
      };
      if (translations !== undefined && translations !== null) {
        payload.translations = compactTranslationsForApi(translations);
      }
      await menuApi.updateCategory(menuId, id, payload);
      set((s) => ({
        categories: s.categories.map((c) =>
          c.id === id
            ? {
                ...c,
                name: trimmed,
                image: storedRef,
                imageUrl: resolveAssetUrl(storedRef),
                ...(translations !== undefined && translations !== null ? { translations } : {}),
              }
            : c,
        ),
      }));
    } catch (e) {
      set({ error: e?.message || "Failed to update category." });
    }
  },

  deleteCategory: async (id) => {
    if (!id) return;
    set({ error: "" });
    try {
      const menuId = getActiveMenuIdFromContext();
      if (!menuId) throw new Error("Select an active menu first.");
      await menuApi.deleteCategory(menuId, id);
      set((s) => ({
        categories: s.categories.filter((c) => c.id !== id),
        items: s.items.map((it) => (it.categoryId === id ? { ...it, categoryId: "" } : it)),
      }));
    } catch (e) {
      set({ error: e?.message || "Failed to delete category." });
    }
  },

  addItem: async (input) => {
    const { name, description, contents, price, compareAtPrice, categoryId, imageUrl, available, optionGroups, translations } =
      normalizeItemInput(input);
    if (!name) return null;
    if (!Number.isFinite(price) || price < 0) return null;
    if (!categoryId) return null;
    set({ error: "" });

    try {
      const menuId = getActiveMenuIdFromContext();
      if (!menuId) throw new Error("Select an active menu first.");
      const res = await menuApi.createItem(menuId, {
        category_id: Number(categoryId),
        name,
        description: description || null,
        contents: contents || null,
        translations: compactTranslationsForApi(translations),
        price,
        compare_at_price: compareAtPrice,
        image: imageUrl || null,
        available,
        option_groups: optionGroups,
      });
      const it = res?.data;
      if (!it) return null;
      const next = {
        id: String(it.id),
        categoryId: String(it.category_id),
        name: String(it.name),
        description: String(it.description ?? ""),
        contents: String(it.contents ?? ""),
        price: Number(it.price),
        compareAtPrice:
          it.compare_at_price === null || it.compare_at_price === undefined || it.compare_at_price === ""
            ? null
            : Number(it.compare_at_price),
        imageUrl: resolveAssetUrl(it.image),
        available: Boolean(it.available),
        translations: it.translations ?? null,
        optionGroups: Array.isArray(it.option_groups) ? it.option_groups : [],
      };
      set((s) => ({ items: [next, ...s.items] }));
      return next.id;
    } catch (e) {
      set({ error: e?.message || "Failed to create item." });
      return null;
    }
  },

  editItem: async (id, patch) => {
    if (!id) throw new Error("Item id is required.");
    const itemId = String(id);
    const current = get().items.find((it) => String(it.id) === itemId);
    if (!current) throw new Error("Item not found.");

    const merged = { ...current, ...patch };
    const { name, description, contents, price, compareAtPrice, categoryId, imageUrl, available, optionGroups, translations } =
      normalizeItemInput(merged);
    if (!name) throw new Error("Item name is required.");
    if (!Number.isFinite(price) || price < 0) throw new Error("Invalid item price.");
    if (!categoryId) throw new Error("Item category is required.");

    set({ error: "" });
    try {
      const menuId = getActiveMenuIdFromContext();
      if (!menuId) throw new Error("Select an active menu first.");
      const storedRef = normalizeStoredImageRef(imageUrl);
      await menuApi.updateItem(menuId, itemId, {
        category_id: Number(categoryId),
        name,
        description: description || null,
        contents: contents || null,
        translations: compactTranslationsForApi(translations),
        price,
        compare_at_price: compareAtPrice,
        image: storedRef || null,
        available,
        option_groups: optionGroups,
      });

      set((s) => ({
        items: s.items.map((it) =>
          String(it.id) === itemId
            ? {
                ...it,
                name,
                description,
                contents,
                price,
                compareAtPrice,
                categoryId,
                image: storedRef,
                imageUrl: resolveAssetUrl(storedRef),
                available,
                optionGroups,
                translations,
              }
            : it,
        ),
      }));
    } catch (e) {
      set({ error: e?.message || "Failed to update item." });
      throw e;
    }
  },

  editItemPricing: async (id, patch) => {
    if (!id) throw new Error("Item id is required.");
    const current = get().items.find((it) => it.id === id);
    if (!current) throw new Error("Item not found.");

    const priceNum = typeof patch?.price === "number" ? patch.price : Number(patch?.price);
    if (!Number.isFinite(priceNum) || priceNum < 0) throw new Error("Invalid item price.");

    const compareAtNum =
      patch?.compareAtPrice === null || patch?.compareAtPrice === ""
        ? null
        : typeof patch?.compareAtPrice === "number"
          ? patch.compareAtPrice
          : Number(patch?.compareAtPrice);
    const compareAtPrice = Number.isFinite(compareAtNum) && compareAtNum > 0 ? compareAtNum : null;

    set({ error: "" });
    try {
      const menuId = getActiveMenuIdFromContext();
      if (!menuId) throw new Error("Select an active menu first.");
      await menuApi.updateItem(menuId, id, {
        price: priceNum,
        compare_at_price: compareAtPrice,
      });

      set((s) => ({
        items: s.items.map((it) =>
          it.id === id ? { ...it, price: priceNum, compareAtPrice } : it,
        ),
      }));
    } catch (e) {
      set({ error: e?.message || "Failed to update item price." });
      throw e;
    }
  },

  deleteItem: async (id) => {
    if (!id) return;
    set({ error: "" });
    try {
      const menuId = getActiveMenuIdFromContext();
      if (!menuId) throw new Error("Select an active menu first.");
      await menuApi.deleteItem(menuId, id);
      set((s) => ({ items: s.items.filter((it) => it.id !== id) }));
    } catch (e) {
      set({ error: e?.message || "Failed to delete item." });
    }
  },

  toggleItemAvailability: async (id) => {
    if (!id) return;
    const current = get().items.find((it) => it.id === id);
    if (!current) return;
    const nextAvailable = !current.available;
    set({ error: "" });
    // optimistic UI
    set((s) => ({
      items: s.items.map((it) => (it.id === id ? { ...it, available: nextAvailable } : it)),
    }));
    try {
      const menuId = getActiveMenuIdFromContext();
      if (!menuId) throw new Error("Select an active menu first.");
      await menuApi.updateItem(menuId, id, {
        available: nextAvailable,
      });
    } catch (e) {
      // rollback
      set((s) => ({
        items: s.items.map((it) => (it.id === id ? { ...it, available: current.available } : it)),
        error: e?.message || "Failed to toggle availability.",
      }));
    }
  },

  publishMenu: () => {
    const snapshot = {
      publishedAt: new Date().toISOString(),
      categories: get().categories,
      items: get().items,
    };

    try {
      if (typeof window !== "undefined") {
        window.localStorage.setItem(PUBLISHED_MENU_KEY, JSON.stringify(snapshot));
      }
    } catch {
      // ignore write errors
    }

    set({ lastPublishedAt: snapshot.publishedAt });
    return snapshot;
  },
}));

