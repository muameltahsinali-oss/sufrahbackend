import { readFileSync } from "node:fs";
import { resolve } from "node:path";

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

const root = process.cwd();
const previewSettingsFile = readFileSync(resolve(root, "features/editor/buildPreviewSettings.js"), "utf8");
const editorPageFile = readFileSync(resolve(root, "app/dashboard/menu/editor/page.jsx"), "utf8");
const menuRendererFile = readFileSync(resolve(root, "components/menu/MenuRenderer.jsx"), "utf8");

const requiredSettingsKeys = [
  "currency",
  "popularItemIds",
  "coffeePremiumHeroTitle",
  "coffeePremiumHeroSubtitle",
];

for (const key of requiredSettingsKeys) {
  assert(
    previewSettingsFile.includes(`${key}: d.${key}`),
    `buildPreviewSettings must expose '${key}' for round-trip saves.`,
  );
}

assert(
  !editorPageFile.includes("String(sec.type).toLowerCase() === key.toLowerCase()"),
  "updateSectionProps must not fallback to section type matching.",
);

assert(
  menuRendererFile.includes("return prev.previewSettings === next.previewSettings;"),
  "MenuRenderer memo comparator should use cheap reference equality for previewSettings.",
);

console.log("Template editor contract checks passed.");
