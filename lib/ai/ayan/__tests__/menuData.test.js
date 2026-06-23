/**
 * Run: node lib/ai/ayan/__tests__/menuData.test.js
 */

import {
  pickDefaultCategoryId,
  resolveCategoryId,
  resolveItemId,
  countItemsInCategory,
} from "../menuLookup.js";

function assert(cond, msg) {
  if (!cond) {
    console.error(`✗ ${msg}`);
    process.exitCode = 1;
  } else {
    console.log(`✓ ${msg}`);
  }
}

const categories = [
  { id: 1, name: "برجر" },
  { id: 2, name: "مشروبات باردة" },
];

assert(resolveCategoryId(categories, "برجر") === 1, "exact category match");
assert(resolveCategoryId(categories, "مشروبات") === 2, "partial category match");
assert(resolveCategoryId(categories, "حلويات") === null, "missing category");

assert(pickDefaultCategoryId(categories) === null, "multiple categories → no default");
assert(pickDefaultCategoryId([{ id: 9, name: "Only" }]) === 9, "single category default");

const items = [
  { id: 10, name: "برجر كلاسيك", category_id: 1 },
  { id: 11, name: "برجر دبل", category_id: 1 },
];
assert(resolveItemId(items, "برجر كلاسيك") === 10, "exact item match");
assert(resolveItemId(items, "برجر") === null, "ambiguous partial item");
assert(countItemsInCategory(items, 1) === 2, "count items in category");
