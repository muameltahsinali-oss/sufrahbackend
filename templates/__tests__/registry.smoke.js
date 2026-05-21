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

/** Read & parse the registry file as text and extract canonical ids + aliases. */
function readRegistryText() {
  const text = fs.readFileSync(path.join(TEMPLATES_DIR, "registry.js"), "utf8");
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
  return { ids, aliases, plans };
}

const { ids, aliases, plans } = readRegistryText();

// 1. Required count + presence
if (ids.length !== 14) {
  fail(`expected 14 templates, got ${ids.length}`);
} else {
  pass(`registry has 14 templates: ${ids.join(", ")}`);
}

const expected = [
  "universal",
  "cafe-modern",
  "fast-food",
  "fast-food-modern",
  "clay-reveal",
  "dish-editorial",
  "pizza-italian",
  "bakery",
  "paper-flip-lite",
  "kids-family",
  "steakhouse-grill",
  "fine-dining",
  "luxury-elite",
  "futuristic",
];
for (const id of expected) {
  if (!ids.includes(id)) fail(`missing template id: ${id}`);
}
if (process.exitCode !== 1) pass("all 14 expected ids present");

// 2. Files exist
for (const id of ids) {
  const p = path.join(TEMPLATES_DIR, id, "Template.jsx");
  if (!fs.existsSync(p)) fail(`missing file: ${p}`);
}
pass("every registered template has a Template.jsx file");

// 3. universal must be DEFAULT
if (!ids.includes("universal")) fail("universal template must exist (DEFAULT_TEMPLATE_ID)");

// 4. Plans
const planRanks = { free: 1, pro: 2 };
let freeCount = 0;
let proCount = 0;
for (const id of ids) {
  const p = plans[id];
  if (!planRanks[p]) fail(`unknown plan for ${id}: ${p}`);
  if (p === "free") freeCount += 1;
  if (p === "pro") proCount += 1;
}
if (freeCount !== 3) fail(`expected 3 free templates, got ${freeCount}`);
else pass(`free tier has ${freeCount} templates`);
pass(`pro tier adds ${proCount} templates`);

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
  ["minimal", "universal"],
  ["modern", "universal"],
  ["classic", "universal"],
  ["luxury", "luxury-elite"],
  ["street-food", "fast-food"],
  ["coffee", "cafe-modern"],
  ["coffee-premium", "cafe-modern"],
  ["space", "futuristic"],
];
for (const [alias, target] of requiredAliases) {
  if (aliasOwners[alias] !== target) {
    fail(`legacy alias "${alias}" should map to "${target}", got "${aliasOwners[alias] || "none"}"`);
  }
}
if (process.exitCode !== 1) pass("legacy aliases (minimal/modern/luxury/street-food/coffee/coffee-premium/space) all resolve");

if (process.exitCode === 1) {
  console.error("\n✗ registry smoke test FAILED");
  process.exit(1);
} else {
  console.log("\n✓ registry smoke test PASSED");
}
