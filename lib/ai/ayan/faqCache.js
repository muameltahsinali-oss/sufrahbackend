/** Short-lived FAQ reply cache for repeated Ayan questions (Tier A). */

const CACHE = new Map();
const TTL_MS = 24 * 60 * 60 * 1000;
const MAX_ENTRIES = 300;

function normalizeQuestion(text, locale) {
  return String(text || "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 180)
    .concat("|", locale === "en" ? "en" : "ar");
}

export function getFaqCachedReply(message, locale) {
  const key = normalizeQuestion(message, locale);
  const hit = CACHE.get(key);
  if (!hit) return null;
  if (hit.expiresAt <= Date.now()) {
    CACHE.delete(key);
    return null;
  }
  return hit.reply;
}

export function setFaqCachedReply(message, locale, reply) {
  const key = normalizeQuestion(message, locale);
  if (!reply || String(reply).length < 20) return;

  CACHE.set(key, { reply, expiresAt: Date.now() + TTL_MS });

  if (CACHE.size > MAX_ENTRIES) {
    const oldest = CACHE.keys().next().value;
    if (oldest) CACHE.delete(oldest);
  }
}
