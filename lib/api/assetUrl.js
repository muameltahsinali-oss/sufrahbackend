import { getApiBase } from "./config.js";
import { getCdnBase, isDirectApiStorage, isStorageLegacyFallbackEnabled } from "./cdnConfig.js";

function getApiOrigin() {
  const base = String(getApiBase() || "").trim();
  if (!base) return "";
  try {
    return new URL(base).origin;
  } catch {
    return "";
  }
}

function isAbsoluteUrl(raw) {
  return /^(https?:)?\/\//i.test(raw) || raw.startsWith("data:") || raw.startsWith("blob:");
}

function normalizeAbsoluteUrl(raw) {
  if (raw.startsWith("//")) return `https:${raw}`;
  return raw;
}

/** R2 object keys: restaurants/…, malls/…, safrah/… (legacy key prefix). */
function isR2ObjectKey(raw) {
  return /^(restaurants|malls|safrah)\//i.test(raw);
}

function resolveCdnUrl(raw) {
  const cdn = getCdnBase();
  if (!cdn) return "";
  const path = raw.replace(/^\/+/, "");
  return `${cdn}/${path}`;
}

function legacyStorageAliases(stored) {
  const raw = String(stored || "").trim().replace(/^\/+/, "");
  if (!raw) return [];

  const aliases = [];
  const restaurantMatch = raw.match(/^restaurants\/(\d+)\/(logo|cover|items|categories|category|misc)\/(.+)$/i);
  if (restaurantMatch) {
    const [, menuId, kind, rest] = restaurantMatch;
    const legacyKinds = kind === "categories" || kind === "category" ? ["categories", "category"] : [kind];
    for (const legacyKind of legacyKinds) {
      aliases.push(`safrah/menus/${menuId}/${legacyKind}/${rest}`);
      aliases.push(`safrah/menu/${menuId}/${legacyKind}/${rest}`);
    }
  }

  if (raw.startsWith("safrah/menus/") || raw.startsWith("safrah/menu/")) {
    const legacyMatch = raw.match(/^safrah\/menus?\/(\d+)\/(logo|cover|items|categories|category|misc)\/(.+)$/i);
    if (legacyMatch) {
      const [, menuId, kind, rest] = legacyMatch;
      aliases.push(`restaurants/${menuId}/${kind}/${rest}`);
      if (kind === "category") aliases.push(`restaurants/${menuId}/categories/${rest}`);
      if (kind === "categories") aliases.push(`restaurants/${menuId}/category/${rest}`);
    }
  }

  return aliases;
}

function pushLegacyStorageCandidates(stored, push, origin) {
  if (!origin || !isStorageLegacyFallbackEnabled()) return;

  const raw = String(stored || "").trim();
  const paths = new Set([raw.replace(/^\/+/, ""), ...legacyStorageAliases(raw)]);

  for (const path of paths) {
    if (!path) continue;
    if (path.startsWith("/storage/") || path.startsWith("storage/")) {
      push(path.startsWith("/") ? `${origin}${path}` : `${origin}/${path}`);
      continue;
    }
    if (isR2ObjectKey(path) || path.startsWith("safrah/")) {
      push(`${origin}/storage/${path.replace(/^\/+/, "")}`);
    }
  }
}
function resolveLegacyStorageUrl(raw, origin) {
  if (!origin || !isStorageLegacyFallbackEnabled()) return "";
  if (raw.startsWith("/storage/")) return `${origin}${raw}`;
  if (raw.startsWith("storage/")) return `${origin}/${raw}`;
  if (isR2ObjectKey(raw) || raw.startsWith("safrah/")) return `${origin}/storage/${raw.replace(/^\/+/, "")}`;
  if (raw.startsWith("/")) return `${origin}${raw}`;
  return `${origin}/${raw.replace(/^\/+/, "")}`;
}

export function resolveAssetUrl(input) {
  const candidates = resolveAssetUrlCandidates(input);
  return candidates[0] || "";
}

/** CDN first, then legacy API /storage when R2 key or migration fallback applies. */
export function resolveAssetUrlCandidates(input) {
  const stored = readStoredAssetRef(input);
  if (!stored) return [];

  const seen = new Set();
  const out = [];

  const push = (url) => {
    const normalized = String(url || "").trim();
    if (!normalized || seen.has(normalized)) return;
    seen.add(normalized);
    out.push(normalized);
  };

  push(resolvePrimaryAssetUrl(stored));

  const origin = getApiOrigin();
  pushLegacyStorageCandidates(stored, push, origin);

  return out;
}

function resolvePrimaryAssetUrl(input) {
  const raw = String(input || "").trim();
  if (!raw) return "";

  if (isAbsoluteUrl(raw)) return normalizeAbsoluteUrl(raw);

  const origin = getApiOrigin();
  const directStorage = isDirectApiStorage();

  if (raw.startsWith("/storage/") || raw.startsWith("storage/")) {
    return resolveLegacyStorageUrl(raw, origin) || raw;
  }

  if (isR2ObjectKey(raw) || raw.startsWith("safrah/")) {
    if (!directStorage) {
      const cdnUrl = resolveCdnUrl(raw);
      if (cdnUrl) return cdnUrl;
    }
    return resolveLegacyStorageUrl(raw, origin) || raw;
  }

  if (!origin) return raw;

  if (raw.startsWith("/")) {
    return resolveLegacyStorageUrl(raw, origin) || raw;
  }

  if (!directStorage) {
    const cdnUrl = resolveCdnUrl(raw);
    if (cdnUrl) return cdnUrl;
  }

  return resolveLegacyStorageUrl(raw, origin) || raw;
}

/**
 * Normalize an uploaded or legacy asset URL to a portable stored reference.
 * Prefer `/storage/...` paths so re-login and host changes keep working.
 */
/** Read a stored asset ref from settings/API (string, legacy path, or upload payload object). */
export function readStoredAssetRef(value) {
  if (value == null || value === "") return "";
  if (typeof value === "object") {
    const ref = value.storedRef ?? value.path ?? value.key ?? value.url ?? "";
    return toStoredAssetRef(ref);
  }
  const str = String(value).trim();
  if (!str || str === "[object Object]") return "";
  return toStoredAssetRef(str);
}

export function toStoredAssetRef(input) {
  const raw = String(input || "").trim();
  if (!raw) return "";
  if (raw.startsWith("blob:") || raw.startsWith("data:")) return "";

  if (isDirectApiStorage()) {
    if (raw.startsWith("/storage/")) return raw;
    if (raw.startsWith("storage/")) return `/${raw.replace(/^\/+/, "")}`;
  }

  const cdn = getCdnBase();
  if (cdn && raw.startsWith(cdn)) {
    const key = raw.slice(cdn.length).replace(/^\/+/, "");
    return key || raw;
  }

  const origin = getApiOrigin();
  if (origin && raw.startsWith(origin)) {
    const rest = raw.slice(origin.length);
    return rest.startsWith("/") ? rest : `/${rest}`;
  }

  const storageMatch = raw.match(/\/storage\/(.+)$/i);
  if (storageMatch) {
    return `/storage/${storageMatch[1]}`;
  }

  if (raw.startsWith("/storage/") || raw.startsWith("storage/")) {
    const withoutStorage = raw.replace(/^\/?storage\//, "");
    if (isR2ObjectKey(withoutStorage) || withoutStorage.startsWith("safrah/")) {
      return withoutStorage;
    }
    return raw.startsWith("/") ? raw : `/${raw}`;
  }

  if (raw.startsWith("safrah/") || isR2ObjectKey(raw)) {
    return raw.startsWith("/") ? raw.slice(1) : raw;
  }

  return raw;
}
