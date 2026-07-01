#!/usr/bin/env node
/**
 * One-time seed: import stock dish images from placeholderImages.shared.js into the platform media library.
 *
 * Usage:
 *   API_URL=https://api.example.com/api ADMIN_TOKEN=<platform_admin_bearer> node scripts/seed-media-library.mjs
 *
 * Options (env):
 *   SEED_LIMIT=60        — max entries to upload (default 60)
 *   SEED_DRY_RUN=1       — list candidates only, no uploads
 *   SEED_SKIP_EXISTING=1 — skip when label_en already exists (default on)
 */

import { STOCK_IMAGES } from "../lib/ai/placeholderImages.shared.js";

const base = String(process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || "").replace(/\/$/, "");
const token = process.env.ADMIN_TOKEN || process.env.STAGING_ADMIN_TOKEN || "";
const limit = Math.max(1, Number(process.env.SEED_LIMIT || 60) || 60);
const dryRun = ["1", "true", "yes"].includes(String(process.env.SEED_DRY_RUN || "").toLowerCase());
const skipExisting = !["0", "false", "no"].includes(String(process.env.SEED_SKIP_EXISTING ?? "1").toLowerCase());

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

async function downloadImage(url) {
  const res = await fetch(url, { redirect: "follow" });
  if (!res.ok) throw new Error(`download ${res.status} for ${url}`);
  const contentType = res.headers.get("content-type") || "image/jpeg";
  const buffer = Buffer.from(await res.arrayBuffer());
  return { buffer, contentType };
}

async function uploadEntry({ key, url }) {
  const labelEn = humanizeKey(key);
  const labelAr = labelEn;
  const tags = tagsFromKey(key);

  if (dryRun) {
    console.log(`[dry-run] would upload: ${key} → ${labelEn}`);
    return { skipped: false, dryRun: true };
  }

  const { buffer, contentType } = await downloadImage(url);
  const ext = contentType.includes("webp") ? "webp" : contentType.includes("png") ? "png" : "jpg";
  const form = new FormData();
  form.append("type", "item");
  form.append("label_en", labelEn);
  form.append("label_ar", labelAr);
  form.append("tags", JSON.stringify(tags));
  form.append("group_key", tags[0] || "stock");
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

async function main() {
  if (!base) {
    console.error("Set API_URL (e.g. https://api.example.com/api)");
    process.exit(1);
  }
  if (!token && !dryRun) {
    console.error("Set ADMIN_TOKEN (platform admin Bearer token)");
    process.exit(1);
  }

  const candidates = Object.entries(STOCK_IMAGES).slice(0, limit);
  console.log(`Seed media library → ${base} (${candidates.length} candidates, dryRun=${dryRun})`);

  let existingLabels = new Set();
  if (skipExisting && !dryRun) {
    const listed = await apiGet("/admin/media-library?type=item");
    const rows = Array.isArray(listed?.data) ? listed.data : [];
    existingLabels = new Set(rows.map((row) => String(row.label_en || "").trim().toLowerCase()).filter(Boolean));
    console.log(`Existing item library entries: ${existingLabels.size}`);
  }

  let uploaded = 0;
  let skipped = 0;
  let failed = 0;

  for (const [key, url] of candidates) {
    const labelEn = humanizeKey(key).toLowerCase();
    if (skipExisting && existingLabels.has(labelEn)) {
      skipped += 1;
      console.log(`skip (exists): ${key}`);
      continue;
    }
    try {
      const result = await uploadEntry({ key, url });
      if (result.dryRun) uploaded += 1;
      else if (result.id) {
        uploaded += 1;
        existingLabels.add(labelEn);
        console.log(`ok: ${key} (#${result.id})`);
      }
    } catch (err) {
      failed += 1;
      console.error(`fail: ${key} — ${err.message}`);
    }
  }

  console.log(`\nDone. uploaded=${uploaded} skipped=${skipped} failed=${failed}`);
  if (failed > 0) process.exit(1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
