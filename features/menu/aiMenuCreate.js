import { menuApi } from "./menu.api";
import { mergeAiIdentityIntoSettings } from "../../lib/ai/menuParseUtils";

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
  const categories = Array.isArray(catalog?.categories) ? catalog.categories : [];
  if (!categories.length) {
    throw new Error("empty_catalog");
  }

  const identitySettings = mergeAiIdentityIntoSettings(
    {
      aiGenerated: true,
      aiSource: options.source || "gemini",
    },
    options.applyIdentity === false ? {} : catalog?.identity,
  );

  const createMenuJson = await menuApi.createMenu({
    name: String(catalog?.menuNameSuggestion || options.defaultMenuName || "My Menu").trim(),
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
        name: itemName,
        price: itemPrice,
        available: true,
      });
    }
  }

  return createdMenu;
}
