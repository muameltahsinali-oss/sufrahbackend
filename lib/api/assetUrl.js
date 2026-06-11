import { getApiBase } from "./config";

function getApiOrigin() {
  const base = String(getApiBase() || "").trim();
  if (!base) return "";
  try {
    return new URL(base).origin;
  } catch {
    return "";
  }
}

export function resolveAssetUrl(input) {
  const raw = String(input || "").trim();
  if (!raw) return "";

  if (/^(https?:)?\/\//i.test(raw) || raw.startsWith("data:") || raw.startsWith("blob:")) {
    if (raw.startsWith("//")) {
      return `https:${raw}`;
    }
    return raw;
  }

  const origin = getApiOrigin();
  if (!origin) return raw;

  if (raw.startsWith("/")) {
    return `${origin}${raw}`;
  }

  if (raw.startsWith("storage/")) {
    return `${origin}/${raw}`;
  }

  if (raw.startsWith("safrah/")) {
    return `${origin}/storage/${raw}`;
  }

  return `${origin}/${raw.replace(/^\/+/, "")}`;
}

/**
 * Normalize an uploaded or legacy asset URL to a portable stored reference.
 * Prefer `/storage/...` paths so re-login and host changes keep working.
 */
export function toStoredAssetRef(input) {
  const raw = String(input || "").trim();
  if (!raw) return "";
  if (raw.startsWith("blob:") || raw.startsWith("data:")) return "";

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
    return raw.startsWith("/") ? raw : `/${raw}`;
  }

  if (raw.startsWith("safrah/")) {
    return `/storage/${raw}`;
  }

  return raw;
}

