/**
 * Run: node lib/menu/__tests__/localizeContent.test.js
 */

import { localizeMenuPayload, resolveLocalizedField } from "../localizeContent.js";

function assert(cond, msg) {
  if (!cond) {
    console.error(`✗ ${msg}`);
    process.exitCode = 1;
  } else {
    console.log(`✓ ${msg}`);
  }
}

{
  const item = {
    name: "Base",
    translations: { en: { name: "English Name", description: "Desc" } },
  };
  assert(resolveLocalizedField(item, "name", "en") === "English Name", "reads translation name");
  assert(resolveLocalizedField(item, "name", "ar") === "Base", "falls back to primary column");
}

{
  const payload = localizeMenuPayload(
    {
      menu: { name: "Menu", settings: { languages: { enabled: ["ar", "en"], default: "ar", primary: "ar" } } },
      categories: [
        {
          id: 1,
          name: "مشروبات",
          translations: { en: { name: "Drinks" } },
          items: [
            {
              id: 10,
              name: "شاي",
              translations: { en: { name: "Tea", description: "Hot" } },
              option_groups: [],
            },
          ],
        },
      ],
    },
    "en",
  );
  assert(payload.categories[0].name === "Drinks", "localizes category");
  assert(payload.categories[0].items[0].name === "Tea", "localizes item");
}

if (!process.exitCode) {
  console.log("\nAll localize content tests passed.");
}
