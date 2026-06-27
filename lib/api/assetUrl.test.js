/**
 * Run: node lib/api/assetUrl.test.js
 */

import {
  readStoredAssetRef,
  resolveAssetUrl,
  resolveAssetUrlCandidates,
  toStoredAssetRef,
} from "./assetUrl.js";

const ORIGINAL_ENV = { ...process.env };

function assert(cond, msg) {
  if (!cond) {
    console.error(`✗ ${msg}`);
    process.exitCode = 1;
  } else {
    console.log(`✓ ${msg}`);
  }
}

function withEnv(overrides, fn) {
  const keys = new Set([...Object.keys(process.env), ...Object.keys(overrides)]);
  const prev = {};
  for (const key of keys) {
    prev[key] = process.env[key];
    if (overrides[key] === undefined) delete process.env[key];
    else process.env[key] = overrides[key];
  }
  try {
    fn();
  } finally {
    for (const key of keys) {
      if (prev[key] === undefined) delete process.env[key];
      else process.env[key] = prev[key];
    }
  }
}

withEnv(
  {
    NEXT_PUBLIC_API_BASE_URL: "https://api.tawlah.rest/api",
    NEXT_PUBLIC_CDN_URL: "https://cdn.tawlah.rest",
    STORAGE_LEGACY_FALLBACK: "true",
  },
  () => {
    const key = "restaurants/42/categories/abc.webp";
    const candidates = resolveAssetUrlCandidates(key);
    assert(candidates.length >= 2, "R2 key yields CDN and legacy candidates");
    assert(candidates[0] === "https://cdn.tawlah.rest/restaurants/42/categories/abc.webp", "CDN candidate first");
    assert(
      candidates.some((url) => url === "https://api.tawlah.rest/storage/restaurants/42/categories/abc.webp"),
      "legacy storage fallback candidate",
    );
    assert(resolveAssetUrl(key) === candidates[0], "resolveAssetUrl returns primary candidate");
  },
);

withEnv(
  {
    NEXT_PUBLIC_API_BASE_URL: "https://api.tawlah.rest/api",
    STORAGE_LEGACY_FALLBACK: "true",
  },
  () => {
    delete process.env.NEXT_PUBLIC_CDN_URL;
    const key = "restaurants/7/logo/logo.webp";
    const candidates = resolveAssetUrlCandidates(key);
    assert(
      candidates.includes("https://api.tawlah.rest/storage/restaurants/7/logo/logo.webp"),
      "legacy storage URL without CDN",
    );
    assert(candidates[0] === "https://api.tawlah.rest/storage/restaurants/7/logo/logo.webp", "legacy URL is primary without CDN");
  },
);

withEnv({}, () => {
  const external = "https://images.pexels.com/photos/12345/example.jpeg";
  const candidates = resolveAssetUrlCandidates(external);
  assert(candidates.length === 1, "external URL has single candidate");
  assert(candidates[0] === external, "external URL passes through unchanged");
});

withEnv(
  {
    NEXT_PUBLIC_CDN_URL: "https://cdn.tawlah.rest",
  },
  () => {
    const cdnUrl = "https://cdn.tawlah.rest/restaurants/1/items/x.webp";
    const ref = toStoredAssetRef(cdnUrl);
    assert(ref === "restaurants/1/items/x.webp", "CDN URL normalizes to object key");
    assert(readStoredAssetRef(ref) === ref, "stored ref reads back cleanly");
  },
);

withEnv(
  {
    NEXT_PUBLIC_API_BASE_URL: "https://api.tawlah.rest/api",
  },
  () => {
    const legacy = "https://api.tawlah.rest/storage/safrah/menus/1/logo.webp";
    const ref = toStoredAssetRef(legacy);
    assert(ref.includes("safrah/") || ref.includes("storage/"), "legacy storage URL normalizes to portable ref");
  },
);

withEnv(
  {
    NEXT_PUBLIC_API_BASE_URL: "https://api.tawlah.rest/api",
    STORAGE_LEGACY_FALLBACK: "true",
  },
  () => {
    delete process.env.NEXT_PUBLIC_CDN_URL;
    const stored = "/storage/safrah/menus/9/categories/pic.webp";
    const ref = toStoredAssetRef(stored);
    assert(ref === stored, "direct storage keeps /storage/ ref unchanged");
    assert(
      resolveAssetUrl(stored) === "https://api.tawlah.rest/storage/safrah/menus/9/categories/pic.webp",
      "direct storage resolves to api.tawlah.rest",
    );
  },
);

withEnv(
  {
    NEXT_PUBLIC_API_BASE_URL: "https://api.tawlah.rest/api",
    STORAGE_LEGACY_FALLBACK: "true",
  },
  () => {
    delete process.env.NEXT_PUBLIC_CDN_URL;
    const key = "restaurants/7/categories/abc.webp";
    const candidates = resolveAssetUrlCandidates(key);
    assert(
      candidates.includes("https://api.tawlah.rest/storage/safrah/menus/7/categories/abc.webp"),
      "restaurants key also tries safrah/menus legacy path",
    );
  },
);

console.log("All assetUrl tests finished.");
