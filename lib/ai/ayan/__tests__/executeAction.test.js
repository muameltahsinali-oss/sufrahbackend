/**
 * Run: node lib/ai/ayan/__tests__/executeAction.test.js
 */

import { validateAyanAction } from "../validateAction.js";

function assert(cond, msg) {
  if (!cond) {
    console.error(`✗ ${msg}`);
    process.exitCode = 1;
  } else {
    console.log(`✓ ${msg}`);
  }
}

function expectThrows(fn, msg) {
  let threw = false;
  try {
    fn();
  } catch {
    threw = true;
  }
  assert(threw, msg);
}

expectThrows(() => validateAyanAction(null), "null action throws");
expectThrows(() => validateAyanAction({ type: "update_item" }), "update_item without menu_id throws");
expectThrows(
  () => validateAyanAction({ type: "update_item", menu_id: 1 }),
  "update_item without item_id throws",
);
expectThrows(
  () => validateAyanAction({ type: "create_item", menu_id: 1, payload: { name: "X" } }),
  "create_item without category_id throws",
);
expectThrows(
  () => validateAyanAction({ type: "delete_category", menu_id: 1 }),
  "delete_category without category_id throws",
);

validateAyanAction({ type: "create_menu_wizard", payload: { name: "Test" } });
assert(true, "create_menu_wizard skips menu_id check");
