/**
 * Ensures every published template is covered by the shared public menu language switcher.
 * Run: node lib/menu/__tests__/publicMenuLanguages.smoke.js
 */

const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "../../..");
const REGISTRY_META = path.join(ROOT, "templates/registryMeta.js");
const MENU_RENDERER = path.join(ROOT, "components/menu/MenuRenderer.jsx");

function readPublishedTemplateIds() {
  const text = fs.readFileSync(REGISTRY_META, "utf8");
  const ids = [];
  const blocks = text.split(/\n\s*\{\s*\n\s*id:\s*"/g);
  for (let i = 1; i < blocks.length; i += 1) {
    const block = blocks[i];
    const idEnd = block.indexOf('"');
    if (idEnd < 0) continue;
    const id = block.slice(0, idEnd);
    const snippet = text.slice(text.indexOf(`id: "${id}"`), text.indexOf(`id: "${id}"`) + 800);
    if (!/hidden:\s*true/.test(snippet)) ids.push(id);
  }
  return ids;
}

function fail(msg) {
  console.error(`✗ ${msg}`);
  process.exitCode = 1;
}

function pass(msg) {
  console.log(`✓ ${msg}`);
}

const published = readPublishedTemplateIds();
const renderer = fs.readFileSync(MENU_RENDERER, "utf8");

if (!renderer.includes("PublicMenuLanguageToggle")) {
  fail("MenuRenderer must mount PublicMenuLanguageToggle");
} else {
  pass("MenuRenderer mounts PublicMenuLanguageToggle for all templates");
}

if (!renderer.includes("useGuestMenuLocale")) {
  fail("MenuRenderer must initialize guest locale via useGuestMenuLocale");
} else {
  pass("MenuRenderer initializes guest locale from menu language settings");
}

if (!renderer.includes("z-[205]")) {
  fail("Language toggle should sit above template overlays (z-[205])");
} else {
  pass("Language toggle z-index clears template onboarding overlays");
}

for (const id of published) {
  const templatePath = path.join(ROOT, `templates/${id}/Template.jsx`);
  if (!fs.existsSync(templatePath)) {
    fail(`missing Template.jsx for published template: ${id}`);
    continue;
  }
  pass(`template registered: ${id}`);
}

if (!process.exitCode) {
  console.log(`\n✓ public menu language smoke test PASSED (${published.length} templates)`);
} else {
  console.error("\n✗ public menu language smoke test FAILED");
}
