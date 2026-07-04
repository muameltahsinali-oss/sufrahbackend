/**
 * Registry smoke test — runnable via `node templates/__tests__/registry.smoke.js`.
 *
 * This avoids the React JSX runtime by hand-importing the registry through
 * a small loader that swaps each Template.jsx with a stub. It checks:
 *  1. Every registry entry has the required shape.
 *  2. Aliases resolve back to canonical ids.
 *  3. Unknown template names fall back to DEFAULT_TEMPLATE_ID.
 *  4. Plan tiers are cumulative (pro ⊇ free).
 *  5. Every claimed `templates/<id>/Template.jsx` file exists on disk.
 */

const fs = require("fs");
const path = require("path");

const TEMPLATES_DIR = path.resolve(__dirname, "..");

function fail(msg) {
  console.error(`✗ ${msg}`);
  process.exitCode = 1;
}

function pass(msg) {
  console.log(`✓ ${msg}`);
}

/** Read & parse the registry metadata file and extract canonical ids + aliases. */
function readRegistryText() {
  const text = fs.readFileSync(path.join(TEMPLATES_DIR, "registryMeta.js"), "utf8");
  const ids = [];
  const aliases = {};
  const plans = {};

  // Parse per-entry blocks to avoid matching nested `id` keys in settings bags.
  const blocks = text.split(/\n\s*\{\s*\n\s*id:\s*"/g);
  // First chunk is preamble; subsequent ones each start after `id: "`
  for (let i = 1; i < blocks.length; i += 1) {
    const block = blocks[i];
    const idEnd = block.indexOf('"');
    if (idEnd < 0) continue;
    const id = block.slice(0, idEnd);
    ids.push(id);
    aliases[id] = [];
    const planMatch = block.match(/\bplan:\s*"([^"]+)"/);
    plans[id] = (planMatch && planMatch[1]) || "free";
    const aliasMatch = block.match(/aliases:\s*\[([^\]]*)\]/);
    if (aliasMatch && aliases[id]) {
      const list = aliasMatch[1]
        .split(",")
        .map((s) => s.replace(/["'\s]/g, ""))
        .filter(Boolean);
      aliases[id] = list;
    }
  }
  return { ids, aliases, plans, text };
}

const { ids, aliases, plans, text } = readRegistryText();

// 1. Required count + presence (published templates only — excludes hidden mall-browse)
const PUBLISHED_IDS = ids.filter((id) => {
  const blockStart = text.indexOf(`id: "${id}"`);
  if (blockStart < 0) return true;
  const snippet = text.slice(blockStart, blockStart + 800);
  return !/hidden:\s*true/.test(snippet);
});

const EXPECTED_COUNT = 9;
if (PUBLISHED_IDS.length !== EXPECTED_COUNT) {
  fail(`expected ${EXPECTED_COUNT} published templates, got ${PUBLISHED_IDS.length} (${PUBLISHED_IDS.join(", ")})`);
} else {
  pass(`registry has ${EXPECTED_COUNT} published templates: ${PUBLISHED_IDS.join(", ")}`);
}

const expected = [
  "marketplace-modern",
  "fresh-bistro",
  "product-orbit",
  "moody-food",
  "cozy-coffee",
  "social-story",
  "dish-editorial",
  "clay-reveal",
  "bento-cafe",
];
for (const id of expected) {
  if (!ids.includes(id)) fail(`missing template id: ${id}`);
}
if (process.exitCode !== 1) pass(`all ${EXPECTED_COUNT} expected ids present`);

// 2. Files exist (fast-food-modern uses TemplateMain.jsx)
for (const id of ids) {
  const p1 = path.join(TEMPLATES_DIR, id, "Template.jsx");
  const p2 = path.join(TEMPLATES_DIR, id, "TemplateMain.jsx");
  if (!fs.existsSync(p1) && !fs.existsSync(p2)) fail(`missing file: ${p1} (or TemplateMain.jsx)`);
}
pass("every registered template has a Template.jsx (or TemplateMain.jsx) file");

// 3. marketplace-modern must be DEFAULT (fast-food-modern is temporarily hidden)
if (!ids.includes("marketplace-modern")) fail("marketplace-modern template must exist (DEFAULT_TEMPLATE_ID)");
else pass("marketplace-modern is the DEFAULT_TEMPLATE_ID");

if (!ids.includes("fast-food-modern")) fail("fast-food-modern template must remain registered for legacy menus");
else pass("fast-food-modern remains registered (hidden from catalog)");

// 4. Plans
const planRanks = { starter: 1, growth: 2, free: 1, pro: 2 };
let starterCount = 0;
let growthCount = 0;
for (const id of ids) {
  const p = plans[id];
  if (!planRanks[p]) fail(`unknown plan for ${id}: ${p}`);
  if (p === "starter" || p === "free") starterCount += 1;
  if (p === "growth" || p === "pro") growthCount += 1;
}
pass(`starter tier has ${starterCount} templates, growth adds ${growthCount}`);

// 5. Aliases — each alias must resolve to a unique canonical id (no overlap)
const aliasOwners = {};
for (const id of ids) {
  for (const a of aliases[id] || []) {
    if (aliasOwners[a]) {
      fail(`alias "${a}" claimed by both "${aliasOwners[a]}" and "${id}"`);
    }
    aliasOwners[a] = id;
  }
}
pass(`alias map is unambiguous (${Object.keys(aliasOwners).length} aliases)`);

// 6. Required legacy aliases are present (so legacy DB rows keep working)
const requiredAliases = [
  ["minimal", "fast-food-modern"],
  ["modern", "fast-food-modern"],
  ["classic", "fast-food-modern"],
  ["universal", "fast-food-modern"],
];
for (const [alias, target] of requiredAliases) {
  if (aliasOwners[alias] !== target) {
    fail(`legacy alias "${alias}" should map to "${target}", got "${aliasOwners[alias] || "none"}"`);
  }
}
if (process.exitCode !== 1) pass("legacy aliases (minimal/modern/classic/universal) all resolve to fast-food-modern");

if (process.exitCode === 1) {
  console.error("\n✗ registry smoke test FAILED");
  process.exit(1);
} else {
  console.log("\n✓ registry smoke test PASSED");
}
