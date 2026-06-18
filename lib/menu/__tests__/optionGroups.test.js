/**
 * Run: node lib/menu/__tests__/optionGroups.test.js
 */

import { normalizeOptionGroupsForApi } from "../optionGroups.js";

function assert(cond, msg) {
  if (!cond) {
    console.error(`✗ ${msg}`);
    process.exitCode = 1;
  } else {
    console.log(`✓ ${msg}`);
  }
}

{
  const groups = [
    {
      id: 1,
      name: "Size",
      kind: "option",
      preference_input_type: "single",
      options: [{ id: 10, name: "Large", price_delta: 500 }],
    },
  ];
  const next = normalizeOptionGroupsForApi(groups);
  assert(!("preference_input_type" in next[0]), "option groups drop preference_input_type");
  assert(next[0].kind === "option", "option kind preserved");
}

{
  const groups = [
    {
      name: "Notes",
      kind: "preference",
      preference_input_type: "",
      preference_key: "notes",
      options: [{ name: "Extra spicy" }],
    },
  ];
  const next = normalizeOptionGroupsForApi(groups);
  assert(next[0].preference_input_type === "single", "invalid preference type defaults to single");
}

if (!process.exitCode) {
  console.log("\nAll option group tests passed.");
}
