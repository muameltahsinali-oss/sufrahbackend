#!/usr/bin/env node
/**
 * Seed platform media library from verified STOCK_IMAGES URLs + icon catalog.
 *
 * Usage:
 *   API_URL=https://api.example.com/api ADMIN_TOKEN=<platform_admin_bearer> node scripts/seed-media-library.mjs
 *
 * Options (env):
 *   SEED_LIMIT=60           — max dish (item) entries (default 60)
 *   SEED_CATEGORY_LIMIT=8   — max category covers (default 8)
 *   SEED_ICON_LIMIT=50      — max icon entries (default 50)
 *   SEED_DRY_RUN=1          — list candidates only, no uploads
 *   SEED_SKIP_EXISTING=1    — skip when label_en already exists (default on)
 */

import sharp from "sharp";
import { STOCK_IMAGES } from "../lib/ai/placeholderImages.shared.js";
import { LIBRARY_ICONS } from "../lib/media-library/iconCatalog.js";

const base = String(process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || "").replace(/\/$/, "");
const token = process.env.ADMIN_TOKEN || process.env.STAGING_ADMIN_TOKEN || "";
const itemLimit = Math.max(0, Number(process.env.SEED_LIMIT ?? 60));
const categoryLimit = Math.max(0, Number(process.env.SEED_CATEGORY_LIMIT ?? 8));
const iconLimit = Math.max(0, Number(process.env.SEED_ICON_LIMIT ?? 50));
const dryRun = ["1", "true", "yes"].includes(String(process.env.SEED_DRY_RUN || "").toLowerCase());
const skipExisting = !["0", "false", "no"].includes(String(process.env.SEED_SKIP_EXISTING ?? "1").toLowerCase());

const CATEGORY_KEYS = ["burger", "pizza", "coffee", "juiceGlass", "dessert", "salad", "shawarma", "grill"];

const LABEL_AR = {
  juiceGlass: "عصير",
  juiceOrange: "عصير برتقال",
  juiceLemonMint: "عصير ليمون ونعناع",
  burger: "برغر",
  pizza: "بيتزا",
  grill: "مشاوي",
  coffee: "قهوة",
  cola: "كولا",
  water: "ماء",
  ayran: "عيران",
  tea: "شاي",
  dessert: "حلويات",
  salad: "سلطة",
  pasta: "معكرونة",
  rice: "أرز",
  shawarma: "شاورما",
  fries: "بطاطا مقلية",
  iceCreamCup: "آيس كريم",
  fruitPlate: "طبق فواكه",
  smoothieBanana: "سموذي موز",
  genericMeal: "وجبة",
  soup: "شوربة",
  crepe: "كريب",
  waffle: "وافل",
};

function humanizeKey(key) {
  return String(key)
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function tagsFromKey(key) {
  const snake = String(key).replace(/([a-z])([A-Z])/g, "$1_$2").toLowerCase();
  return snake.split("_").filter(Boolean);
}

async function apiGet(path) {
  const res = await fetch(`${base}${path}`, {
    headers: { Accept: "application/json", Authorization: `Bearer ${token}` },
  });
  const json = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(`${path} → ${res.status}: ${json?.message || res.statusText}`);
  }
  return json;
}

async function downloadImage(url, style) {
  const res = await fetch(url, { redirect: "follow" });
  if (!res.ok) throw new Error(`download ${res.status} for ${url}`);
  const contentType = res.headers.get("content-type") || "image/png";
  let buffer = Buffer.from(await res.arrayBuffer());

  if (style === "line" || contentType.includes("svg") || String(url).includes(".svg")) {
    buffer = await sharp(buffer, { density: 150 })
      .resize(128, 128, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .png()
      .toBuffer();
    return { buffer, contentType: "image/png" };
  }

  return { buffer, contentType };
}

async function uploadEntry(candidate) {
  const {
    key,
    url,
    type,
    groupKey,
    label_en: labelEnOverride,
    label_ar: labelArOverride,
    tags: tagsOverride,
    style,
  } = candidate;
  const labelEn = labelEnOverride || humanizeKey(key);
  const labelAr = labelArOverride || LABEL_AR[key] || labelEn;
  const tags = Array.isArray(tagsOverride) && tagsOverride.length ? tagsOverride : tagsFromKey(key);

  if (dryRun) {
    console.log(`[dry-run] would upload (${type}): ${key} → ${labelEn}`);
    return { skipped: false, dryRun: true };
  }

  const { buffer, contentType } = await downloadImage(url, style);
  const ext = contentType.includes("webp") ? "webp" : contentType.includes("png") ? "png" : "jpg";
  const form = new FormData();
  form.append("type", type);
  form.append("label_en", labelEn);
  form.append("label_ar", labelAr);
  form.append("tags", tags.join(","));
  form.append("group_key", groupKey || tags[0] || "stock");
  form.append("is_active", "1");
  form.append("file", new Blob([buffer], { type: contentType }), `${key}.${ext}`);

  const res = await fetch(`${base}/admin/media-library`, {
    method: "POST",
    headers: { Accept: "application/json", Authorization: `Bearer ${token}` },
    body: form,
  });
  const json = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(`upload ${key} → ${res.status}: ${json?.message || res.statusText}`);
  }
  return { skipped: false, id: json?.data?.id };
}

function buildCandidates() {
  const allEntries = Object.entries(STOCK_IMAGES);
  const items = allEntries.slice(0, itemLimit).map(([key, url]) => ({
    key,
    url,
    type: "item",
    groupKey: tagsFromKey(key)[0] || "stock",
  }));

  const categories = CATEGORY_KEYS.filter((key) => STOCK_IMAGES[key])
    .slice(0, categoryLimit)
    .map((key) => ({
      key,
      url: STOCK_IMAGES[key],
      type: "category",
      groupKey: "categories",
    }));

  const icons = LIBRARY_ICONS.slice(0, iconLimit).map((icon) => ({
    key: icon.key,
    url: icon.url,
    type: "icon",
    groupKey: icon.group_key || icon.style || "icons",
    label_en: icon.label_en,
    label_ar: icon.label_ar,
    tags: icon.tags,
    style: icon.style,
  }));

  return [...items, ...categories, ...icons];
}

async function main() {
  if (!base) {
    console.error("Set API_URL (e.g. https://api.example.com/api)");
    process.exit(1);
  }
  if (!token && !dryRun) {
    console.error("Set ADMIN_TOKEN (platform admin Bearer token)");
    process.exit(1);
  }

  const candidates = buildCandidates();
  console.log(
    `Seed media library → ${base} (${candidates.length} candidates: items≤${itemLimit}, categories≤${categoryLimit}, icons≤${iconLimit}, dryRun=${dryRun})`,
  );

  const existingByType = { item: new Set(), category: new Set(), icon: new Set() };
  if (skipExisting && !dryRun) {
    for (const type of ["item", "category", "icon"]) {
      const listed = await apiGet(`/admin/media-library?type=${type}`);
      const rows = Array.isArray(listed?.data) ? listed.data : [];
      existingByType[type] = new Set(
        rows.map((row) => String(row.label_en || "").trim().toLowerCase()).filter(Boolean),
      );
      console.log(`Existing ${type} library entries: ${existingByType[type].size}`);
    }
  }

  let uploaded = 0;
  let skipped = 0;
  let failed = 0;

  for (const candidate of candidates) {
    const labelEn = String(candidate.label_en || humanizeKey(candidate.key)).trim().toLowerCase();
    if (skipExisting && existingByType[candidate.type]?.has(labelEn)) {
      skipped += 1;
      console.log(`skip (exists): [${candidate.type}] ${candidate.key}`);
      continue;
    }
    try {
      const result = await uploadEntry(candidate);
      if (result.dryRun) uploaded += 1;
      else if (result.id) {
        uploaded += 1;
        existingByType[candidate.type]?.add(labelEn);
        console.log(`ok [${candidate.type}]: ${candidate.key} (#${result.id})`);
      }
    } catch (err) {
      failed += 1;
      console.error(`fail [${candidate.type}]: ${candidate.key} — ${err.message}`);
    }
  }

  console.log(`\nDone. uploaded=${uploaded} skipped=${skipped} failed=${failed}`);
  if (failed > 0) process.exit(1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
