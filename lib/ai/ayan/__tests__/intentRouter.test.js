/**
 * Run: node lib/ai/ayan/__tests__/intentRouter.test.js
 */

import { classifyAyanIntent, detectMenuMutationIntent } from "../intentRouter.js";

function assert(cond, msg) {
  if (!cond) {
    console.error(`✗ ${msg}`);
    process.exitCode = 1;
  } else {
    console.log(`✓ ${msg}`);
  }
}

assert(detectMenuMutationIntent("أضف صنف برجر 8000") === true, "Arabic add item");
assert(detectMenuMutationIntent("احذف صنف شاورما") === true, "Arabic delete item");
assert(detectMenuMutationIntent("add burger item") === true, "English add item");
assert(detectMenuMutationIntent("delete category drinks") === true, "English delete category");
assert(detectMenuMutationIntent("كيف أضيف صنف؟") === false, "how-to is not mutation");
assert(detectMenuMutationIntent("hello") === false, "greeting is not mutation");

assert(classifyAyanIntent("أضف صنف برجر كلاسيك 8000") === "B", "short CRUD → tier B");
assert(classifyAyanIntent("احذف صنف شاورما") === "B", "short delete → tier B");
assert(classifyAyanIntent("ما هو السعر؟") === "A", "FAQ → tier A");
assert(classifyAyanIntent("create a new menu please") === "C", "wizard → tier C");
