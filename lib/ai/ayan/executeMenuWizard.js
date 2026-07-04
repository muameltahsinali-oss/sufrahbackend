import { menuApi } from "../../../features/menu/menu.api";
import { canCreateMenu, isTemplateAllowed } from "../../permissions";

/**
 * Execute confirmed menu wizard creation.
 * @param {object} action - proposed_action with type create_menu_wizard
 * @param {object} user
 */
export async function executeMenuWizardAction(action, user) {
  const payload = action?.payload || {};
  const name = String(payload.name || "").trim();
  const template = String(payload.template || "").trim();

  if (!name) throw new Error("Missing menu name.");
  if (!template) throw new Error("Missing template.");

  const menuGate = canCreateMenu(user, action?.menu_count ?? 0);
  if (!menuGate.allowed) {
    throw new Error(
      menuGate.reason === "menu_limit"
        ? "Menu limit reached for your plan."
        : "Cannot create menu.",
    );
  }

  if (!isTemplateAllowed(user, template)) {
    throw new Error("This template requires a Growth subscription.");
  }

  const settings = {};
  if (payload.primary_color) settings.primaryColor = payload.primary_color;
  if (payload.logo_url) settings.logo = payload.logo_url;
  if (payload.cover_url) settings.cover = payload.cover_url;

  const createRes = await menuApi.createMenu({
    name,
    template,
    mode: "online",
    settings,
  });
  const menu = createRes?.data ?? createRes;
  if (!menu?.id) throw new Error("Menu creation failed.");

  const menuId = menu.id;
  const categoryMap = new Map();

  if (payload.create_starter_categories && Array.isArray(payload.categories)) {
    for (const categoryName of payload.categories) {
      const clean = String(categoryName || "").trim();
      if (!clean) continue;
      const catRes = await menuApi.createCategory(menuId, { name: clean });
      const cat = catRes?.data ?? catRes;
      if (cat?.id) categoryMap.set(clean, cat.id);
    }
  }

  if (payload.create_starter_items && Array.isArray(payload.starter_items)) {
    for (const item of payload.starter_items) {
      const itemName = String(item?.name || "").trim();
      const price = Number(item?.price);
      if (!itemName || !Number.isFinite(price) || price < 0) continue;

      let categoryId = null;
      const catName = String(item?.category || "").trim();
      if (catName && categoryMap.has(catName)) {
        categoryId = categoryMap.get(catName);
      } else if (categoryMap.size) {
        categoryId = [...categoryMap.values()][0];
      }

      await menuApi.createItem(menuId, {
        name: itemName,
        price,
        ...(categoryId ? { category_id: categoryId } : {}),
        available: true,
      });
    }
  }

  return { menu, menuId };
}
