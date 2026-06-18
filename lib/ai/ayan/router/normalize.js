/**
 * Normalize user text for intent matching (Arabic dialect + punctuation).
 */

const AR_DIACRITICS = /[\u064B-\u065F\u0670]/g;
const PUNCTUATION = /[؟?!.,،:;…"'«»()[\]{}]/g;

export function normalizeAyanText(text) {
  return String(text || "")
    .trim()
    .toLowerCase()
    .replace(AR_DIACRITICS, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .replace(PUNCTUATION, " ")
    .replace(/\s+/g, " ")
    .trim();
}
