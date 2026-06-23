/**
 * Pre-flight validation for confirmed Ayan actions (testable without API).
 * @param {object} action
 */
export function validateAyanAction(action) {
  if (!action?.type) {
    throw new Error("Invalid action.");
  }

  if (action.type === "navigate" || action.type === "create_menu_wizard") {
    return;
  }

  if (!action?.menu_id) {
    throw new Error("Invalid action.");
  }

  if (action.type === "update_item" && !action.item_id) {
    throw new Error("Missing item_id.");
  }

  if (action.type === "delete_item" && !action.item_id) {
    throw new Error("Missing item_id.");
  }

  if (action.type === "create_item") {
    const payload = action.payload || {};
    if (!payload.name) throw new Error("Missing item name.");
    if (!payload.category_id) throw new Error("Missing category_id.");
  }

  if (action.type === "create_category") {
    const payload = action.payload || {};
    if (!payload.name) throw new Error("Missing category name.");
  }

  if (action.type === "update_category" && !action.category_id) {
    throw new Error("Missing category_id.");
  }

  if (action.type === "delete_category" && !action.category_id) {
    throw new Error("Missing category_id.");
  }

  if (action.type === "change_template" && !action.payload?.template) {
    throw new Error("Missing template.");
  }
}
