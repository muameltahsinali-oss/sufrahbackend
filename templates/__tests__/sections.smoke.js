/**
 * Sections editor smoke test — runnable via:
 *   node templates/__tests__/sections.smoke.js
 *
 * Avoids the React JSX runtime: works on file/text inspection only.
 *
 * Verifies:
 *  1. SECTION_TYPE_CATALOG has all 8 expected types with valid groups.
 *  2. Each `allowMultiple: false` type appears at most once in DEFAULTS.sections.
 *  3. The 3 new shared parts exist on disk (Gallery / Testimonials / Spacer).
 *  4. The renderUniversalSection helper exists and dispatches the 3 new types.
 *  5. fast-food-modern template uses StandardMenuShell (shared shell pattern).
 */

const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..", "..");
const TEMPLATES_DIR = path.resolve(__dirname, "..");

function fail(msg) {
  console.error(`✗ ${msg}`);
  process.exitCode = 1;
}

function pass(msg) {
  console.log(`✓ ${msg}`);
}

function read(rel) {
  return fs.readFileSync(path.join(ROOT, rel), "utf8");
}

/* 1. SECTION_TYPE_CATALOG ------------------------------------------------- */

const catalogText = read("features/editor/sectionCatalog.js");
const expectedTypes = [
  "hero",
  "categories",
  "footer",
  "banner",
  "featuredItems",
  "gallery",
  "testimonials",
  "spacer",
];
const expectedGroups = ["layout", "content", "media", "social", "spacing"];

for (const t of expectedTypes) {
  const re = new RegExp(`type:\\s*"${t}"`);
  if (!re.test(catalogText)) fail(`SECTION_TYPE_CATALOG missing type: ${t}`);
}
for (const g of expectedGroups) {
  if (!new RegExp(`group:\\s*"${g}"`).test(catalogText)) {
    fail(`SECTION_TYPE_CATALOG missing group: ${g}`);
  }
}
if (process.exitCode !== 1) pass(`section catalog declares all ${expectedTypes.length} types and ${expectedGroups.length} groups`);

/* 2. allowMultiple uniqueness in DEFAULTS.sections ------------------------ */

const settingsText = read("lib/menuSettings.js");
const sectionsBlock = settingsText.match(/sections:\s*\[([^\]]*)\]/);
if (!sectionsBlock) {
  fail("DEFAULTS.sections array not found in lib/menuSettings.js");
} else {
  const lines = sectionsBlock[1].split("\n");
  const counts = {};
  for (const line of lines) {
    const m = line.match(/type:\s*"([^"]+)"/);
    if (!m) continue;
    counts[m[1]] = (counts[m[1]] || 0) + 1;
  }
  // hero / categories / footer are allowMultiple:false in the catalog.
  for (const t of ["hero", "categories", "footer"]) {
    if ((counts[t] || 0) > 1) {
      fail(`DEFAULTS.sections has ${counts[t]} "${t}" entries — allowMultiple is false`);
    }
  }
  if (process.exitCode !== 1) pass("DEFAULTS.sections respects allowMultiple:false (hero/categories/footer ≤ 1)");
}

/* 3. Shared parts on disk ------------------------------------------------- */

const sharedFiles = [
  "templates/_shared/parts/Gallery.jsx",
  "templates/_shared/parts/Testimonials.jsx",
  "templates/_shared/parts/Spacer.jsx",
  "templates/_shared/parts/renderUniversalSection.js",
];
for (const rel of sharedFiles) {
  const p = path.join(ROOT, rel);
  if (!fs.existsSync(p)) fail(`missing shared part: ${rel}`);
}
if (process.exitCode !== 1) pass(`all 3 new shared parts + renderUniversalSection.js exist`);

/* 4. renderUniversalSection dispatches new types -------------------------- */

const renderText = read("templates/_shared/parts/renderUniversalSection.js");
for (const t of ["gallery", "testimonials", "spacer"]) {
  if (!new RegExp(`type === "${t}"`).test(renderText)) {
    fail(`renderUniversalSection does not dispatch "${t}"`);
  }
}
if (process.exitCode !== 1) pass("renderUniversalSection dispatches gallery / testimonials / spacer");

/* 5. fast-food-modern uses StandardMenuShell (shared shell pattern) ------- */

const templateIds = [
  "fast-food-modern",
];
for (const id of templateIds) {
  const p1 = path.join(TEMPLATES_DIR, id, "Template.jsx");
  const p2 = path.join(TEMPLATES_DIR, id, "TemplateMain.jsx");
  const filePath = fs.existsSync(p2) ? p2 : p1;
  if (!fs.existsSync(filePath)) {
    fail(`template missing: ${id}/Template(Main).jsx`);
    continue;
  }
  const txt = fs.readFileSync(filePath, "utf8");
  if (!/StandardMenuShell|renderUniversalSection/.test(txt)) {
    fail(`template ${id} does not use StandardMenuShell or renderUniversalSection`);
  }
}
if (process.exitCode !== 1) pass("fast-food-modern uses StandardMenuShell");

if (process.exitCode === 1) {
  console.error("\n✗ sections smoke test FAILED");
  process.exit(1);
} else {
  console.log("\n✓ sections smoke test PASSED");
}
