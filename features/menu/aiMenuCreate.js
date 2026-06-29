import { menuApi } from "./menu.api";
import { buildAiItemCreatePayload, mergeAiIdentityIntoSettings } from "../../lib/ai/menuParseUtils";
import {
  backfillMenuPlaceholderImages,
  enrichAiCatalogWithPlaceholderImages,
} from "../../lib/ai/attachPlaceholderImages";
import { withPlaceholderImagesWork } from "../../lib/ai/placeholderImagesProgress";
import { isSmartPlaceholderImagesEnabled } from "../../lib/ai/placeholderImages.shared";

/**
 * Create a menu + categories + items from a normalized AI catalog.
 * @param {object} catalog
 * @param {object} options
 * @param {string} [options.source]
 * @param {boolean} [options.applyIdentity]
 * @param {string} [options.defaultMenuName]
 * @returns {Promise<object>} Created menu payload from API
 */
export async function createMenuFromAiCatalog(catalog, options = {}) {
  const attachPlaceholders =
    isSmartPlaceholderImagesEnabled() && options.attachPlaceholderImages !== false;
  const run = async () => {
    const enrichedCatalog = await enrichAiCatalogWithPlaceholderImages(catalog, {
      enabled: attachPlaceholders,
      trackProgress: !attachPlaceholders,
    });
    const categories = Array.isArray(enrichedCatalog?.categories) ? enrichedCatalog.categories : [];
    if (!categories.length) {
      throw new Error("empty_catalog");
    }

    const identitySettings = mergeAiIdentityIntoSettings(
      {
        aiGenerated: true,
        aiSource: options.source || "gemini",
      },
      options.applyIdentity === false ? {} : enrichedCatalog?.identity,
    );

    const createMenuJson = await menuApi.createMenu({
      name: String(enrichedCatalog?.menuNameSuggestion || options.defaultMenuName || "My Menu").trim(),
      settings: identitySettings,
    });
    const createdMenu = createMenuJson?.data;
    if (!createdMenu?.id) {
      throw new Error("create_menu_failed");
    }

    for (const category of categories) {
      const categoryName = String(category?.name || "").trim();
      if (!categoryName) continue;
      const createdCategoryJson = await menuApi.createCategory(createdMenu.id, { name: categoryName });
      const createdCategory = createdCategoryJson?.data;
      if (!createdCategory?.id) continue;

      const items = Array.isArray(category?.items) ? category.items : [];
      for (const item of items) {
        const itemName = String(item?.name || "").trim();
        const itemPrice = Number(item?.price);
        if (!itemName || !Number.isFinite(itemPrice) || itemPrice < 0) continue;
        await menuApi.createItem(createdMenu.id, {
          category_id: createdCategory.id,
          ...buildAiItemCreatePayload(item),
        });
      }
    }

    if (attachPlaceholders) {
      await backfillMenuPlaceholderImages(createdMenu.id, {
        refreshStock: true,
        trackProgress: false,
      });
    }
    return createdMenu;
  };

  if (attachPlaceholders) {
    return withPlaceholderImagesWork(run);
  }
  return run();
}

/**
 * Merge a normalized AI catalog into an existing menu (categories + items).
 * @param {number|string} menuId
 * @param {object} catalog
 * @param {object} [options]
 * @param {object} [options.existingMenu] — current menu object for settings merge
 * @param {string} [options.source]
 * @param {boolean} [options.applyIdentity]
 * @returns {Promise<object>} Updated menu payload
 */
export async function importAiCatalogToMenu(menuId, catalog, options = {}) {
  const attachPlaceholders =
    isSmartPlaceholderImagesEnabled() && options.attachPlaceholderImages !== false;
  const run = async () => {
    const enrichedCatalog = await enrichAiCatalogWithPlaceholderImages(catalog, {
      enabled: attachPlaceholders,
      trackProgress: !attachPlaceholders,
    });
    const aiCategories = Array.isArray(enrichedCatalog?.categories) ? enrichedCatalog.categories : [];
    if (!aiCategories.length) {
      throw new Error("empty_catalog");
    }

    const [categoriesJson, itemsJson] = await Promise.all([
      menuApi.getCategories(menuId),
      menuApi.getItems(menuId),
    ]);
    const existingCategories = Array.isArray(categoriesJson?.data) ? categoriesJson.data : [];
    const existingItems = Array.isArray(itemsJson?.data) ? itemsJson.data : [];

    const categoryById = new Map(existingCategories.map((cat) => [Number(cat.id), cat]));
    const existingCategoryByName = new Map(
      existingCategories.map((cat) => [String(cat?.name || "").trim().toLowerCase(), Number(cat.id)]),
    );
    const existingItemByCategoryName = new Map();
    for (const item of existingItems) {
      const categoryName = String(categoryById.get(Number(item.category_id))?.name || "").trim().toLowerCase();
      if (!categoryName) continue;
      const itemName = String(item?.name || "").trim().toLowerCase();
      if (!itemName) continue;
      if (!existingItemByCategoryName.has(categoryName)) existingItemByCategoryName.set(categoryName, new Set());
      existingItemByCategoryName.get(categoryName).add(itemName);
    }

    for (const category of aiCategories) {
      const categoryName = String(category?.name || "").trim();
      if (!categoryName) continue;
      const key = categoryName.toLowerCase();
      let categoryId = existingCategoryByName.get(key) ?? null;
      if (!categoryId) {
        const createdCategoryJson = await menuApi.createCategory(menuId, { name: categoryName });
        const createdCategory = createdCategoryJson?.data;
        if (!createdCategory?.id) continue;
        categoryId = Number(createdCategory.id);
        existingCategoryByName.set(key, categoryId);
      }

      if (!existingItemByCategoryName.has(key)) {
        existingItemByCategoryName.set(key, new Set());
      }
      const seenItemNames = existingItemByCategoryName.get(key);
      const aiItems = Array.isArray(category?.items) ? category.items : [];
      for (const item of aiItems) {
        const itemName = String(item?.name || "").trim();
        const itemPrice = Number(item?.price);
        if (!itemName || !Number.isFinite(itemPrice) || itemPrice < 0) continue;
        const itemKey = itemName.toLowerCase();
        if (seenItemNames.has(itemKey)) continue;
        await menuApi.createItem(menuId, {
          category_id: categoryId,
          ...buildAiItemCreatePayload(item),
        });
        seenItemNames.add(itemKey);
      }
    }

    const existingMenu = options.existingMenu && typeof options.existingMenu === "object" ? options.existingMenu : null;
    const currentSettings =
      existingMenu?.settings && typeof existingMenu.settings === "object" ? existingMenu.settings : {};
    const identitySettings = mergeAiIdentityIntoSettings(
      {
        ...currentSettings,
        aiGenerated: true,
        aiSource: options.source || "gemini",
      },
      options.applyIdentity === false ? {} : enrichedCatalog?.identity,
    );

    const updatedMenuJson = await menuApi.updateMenu(menuId, {
      settings: identitySettings,
      ...(enrichedCatalog?.menuNameSuggestion && !String(existingMenu?.name || "").trim()
        ? { name: String(enrichedCatalog.menuNameSuggestion).trim() }
        : {}),
    });

    if (attachPlaceholders) {
      await backfillMenuPlaceholderImages(menuId, {
        refreshStock: true,
        trackProgress: false,
      });
    }
    return updatedMenuJson?.data || { ...existingMenu, id: menuId, settings: identitySettings };
  };

  if (attachPlaceholders) {
    return withPlaceholderImagesWork(run);
  }
  return run();
}
