import { menuApi } from "../../../features/menu/menu.api";
import { isTemplateAllowed } from "../../permissions";
import { executeMenuWizardAction } from "./executeMenuWizard";

/**
 * Execute a confirmed Ayan action via existing menu APIs (Laravel enforces permissions).
 * @param {object} action - proposed_action from chat
 * @param {object} user - auth user
 */
export async function executeAyanAction(action, user) {
  if (!action?.type) {
    throw new Error("Invalid action.");
  }

  if (action.type === "navigate") {
    if (action.href && typeof window !== "undefined") {
      window.location.href = action.href;
    }
    return { ok: true };
  }

  if (action.type === "create_menu_wizard") {
    const result = await executeMenuWizardAction(action, user);
    if (typeof window !== "undefined" && result?.menuId) {
      window.location.href = `/dashboard/menu?menu=${encodeURIComponent(result.menuId)}`;
    }
    return result;
  }

  if (!action?.menu_id) {
    throw new Error("Invalid action.");
  }

  const menuId = action.menu_id;

  if (action.type === "update_item") {
    if (!action.item_id) throw new Error("Missing item_id.");
    const res = await menuApi.updateItem(menuId, action.item_id, action.payload || {});
    return res?.data ?? res;
  }

  if (action.type === "create_item") {
    const payload = action.payload || {};
    if (!payload.name) throw new Error("Missing item name.");
    const res = await menuApi.createItem(menuId, payload);
    return res?.data ?? res;
  }

  if (action.type === "toggle_accepting_orders") {
    const menuRes = await menuApi.getMenu(menuId);
    const menu = menuRes?.data ?? menuRes;
    const settings = { ...(menu?.settings || {}), ...(action.payload || {}) };
    const res = await menuApi.updateMenu(menuId, { settings });
    return res?.data ?? res;
  }

  if (action.type === "change_template") {
    const template = action.payload?.template;
    if (!template) throw new Error("Missing template.");
    if (!isTemplateAllowed(user, template)) {
      throw new Error("This template requires a Pro subscription.");
    }
    const res = await menuApi.updateMenu(menuId, { template });
    return res?.data ?? res;
  }

  throw new Error("Unsupported action type.");
}
