/**
 * Run: node lib/ai/ayan/__tests__/toolDefinitions.test.js
 */

import { buildProposedAction, getAyanToolDeclarations } from "../toolDefinitions.js";

function assert(cond, msg) {
  if (!cond) {
    console.error(`✗ ${msg}`);
    process.exitCode = 1;
  } else {
    console.log(`✓ ${msg}`);
  }
}

const context = {
  activeMenu: { id: 5 },
  permissions: {
    can_edit_items: true,
    can_create_items: true,
    can_manage_categories: true,
    can_view_analytics: false,
    can_toggle_orders: false,
    can_create_menu_wizard: false,
    can_change_template: false,
  },
};

const tools = getAyanToolDeclarations(context)[0].functionDeclarations.map((t) => t.name);
assert(tools.includes("delete_item"), "delete_item declared");
assert(tools.includes("create_category"), "create_category declared");
assert(tools.includes("list_categories"), "list_categories declared");

const deleteAction = buildProposedAction(
  "delete_item",
  { menu_id: 5, item_id: 12 },
  context,
  { matchedItem: { id: 12, name: "شاورما", price: 5000 } },
);
assert(deleteAction?.type === "delete_item", "delete_item proposed action");
assert(deleteAction?.item_id === 12, "delete_item item_id");

const catAction = buildProposedAction("create_category", { menu_id: 5, name: "مشروبات" }, context);
assert(catAction?.type === "create_category", "create_category proposed action");
assert(catAction?.payload?.name === "مشروبات", "create_category name payload");

const updateItem = buildProposedAction(
  "update_item",
  { menu_id: 5, item_id: 1, price: 9000, description: "طازج" },
  context,
  {
    matchedItem: { id: 1, name: "برجر", price: 8000, available: true, description: "" },
  },
);
assert(updateItem?.payload?.price === 9000, "update_item price");
assert(updateItem?.payload?.description === "طازج", "update_item description");
