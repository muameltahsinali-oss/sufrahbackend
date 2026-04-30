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

  return `${origin}/${raw.replace(/^\/+/, "")}`;
}

