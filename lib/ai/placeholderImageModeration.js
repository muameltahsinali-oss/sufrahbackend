const DEFAULT_GEMINI_MODEL = "gemini-2.5-flash";
const DEFAULT_GEMINI_BASE_URL = "https://generativelanguage.googleapis.com/v1beta";
const CACHE_TTL_MS = 24 * 60 * 60 * 1000;
const MAX_IMAGE_BYTES = 512 * 1024;
const FETCH_TIMEOUT_MS = 8000;

/** @type {Map<string, { safe: boolean, flags: string[], expiresAt: number }>} */
const moderationCache = new Map();

function cleanText(value) {
  return String(value || "").replace(/\s+/g, " ").trim();
}

function stripCodeFence(raw) {
  const text = String(raw || "").trim();
  if (!text.startsWith("```")) return text;
  return text.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "").trim();
}

function extractGeminiText(payload) {
  const parts = payload?.candidates?.[0]?.content?.parts;
  if (!Array.isArray(parts)) return "";
  return parts
    .map((part) => (typeof part?.text === "string" ? part.text : ""))
    .join("\n")
    .trim();
}

export function isPlaceholderImageModerationEnabled(options = {}) {
  const env = cleanText(options.moderationEnabled ?? process.env.PLACEHOLDER_IMAGE_MODERATION).toLowerCase();
  if (env === "false" || env === "0" || env === "off") return false;
  if (env === "true" || env === "1" || env === "on") return true;
  return Boolean(cleanText(options.geminiApiKey || process.env.GEMINI_API_KEY));
}

export function parseModerationPayload(raw) {
  const text = stripCodeFence(raw);
  if (!text) return { safe: true, flags: [] };

  try {
    const parsed = JSON.parse(text);
    const safe = parsed?.safe !== false;
    const flags = Array.isArray(parsed?.flags)
      ? parsed.flags.map((flag) => cleanText(flag)).filter(Boolean)
      : [];
    if (!safe) return { safe: false, flags: flags.length ? flags : ["unsafe_content"] };
    return { safe: true, flags: [] };
  } catch {
    const lowered = text.toLowerCase();
    if (/("safe"\s*:\s*false|false|unsafe|not safe)/i.test(lowered)) {
      return { safe: false, flags: ["parse_unsafe"] };
    }
    return { safe: true, flags: [] };
  }
}

function readCachedModeration(url) {
  const raw = cleanText(url);
  const row = moderationCache.get(raw);
  if (!row || row.expiresAt <= Date.now()) {
    if (row) moderationCache.delete(raw);
    return null;
  }
  return { safe: row.safe, flags: row.flags };
}

function writeCachedModeration(url, result) {
  const raw = cleanText(url);
  if (!raw) return;
  moderationCache.set(raw, {
    safe: Boolean(result.safe),
    flags: Array.isArray(result.flags) ? result.flags : [],
    expiresAt: Date.now() + CACHE_TTL_MS,
  });
}

function normalizeMimeType(contentType, url) {
  const type = cleanText(contentType).toLowerCase();
  if (type.startsWith("image/jpeg")) return "image/jpeg";
  if (type.startsWith("image/png")) return "image/png";
  if (type.startsWith("image/webp")) return "image/webp";
  if (type.startsWith("image/gif")) return "image/gif";
  if (/\.png(?:\?|$)/i.test(url)) return "image/png";
  if (/\.webp(?:\?|$)/i.test(url)) return "image/webp";
  if (/\.gif(?:\?|$)/i.test(url)) return "image/gif";
  return "image/jpeg";
}

async function fetchImageBytes(url, timeoutMs = FETCH_TIMEOUT_MS) {
  const raw = cleanText(url);
  if (!/^https:\/\//i.test(raw)) return null;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(raw, {
      method: "GET",
      signal: controller.signal,
      redirect: "follow",
      cache: "no-store",
    });
    if (!res.ok) return null;

    const lengthHeader = Number(res.headers.get("content-length") || 0);
    if (Number.isFinite(lengthHeader) && lengthHeader > MAX_IMAGE_BYTES) return null;

    const buffer = Buffer.from(await res.arrayBuffer());
    if (!buffer.length || buffer.length > MAX_IMAGE_BYTES) return null;

    return {
      mimeType: normalizeMimeType(res.headers.get("content-type"), raw),
      data: buffer.toString("base64"),
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function moderateImageWithGemini(imagePart, context, options = {}) {
  const apiKey = cleanText(options.geminiApiKey || process.env.GEMINI_API_KEY);
  if (!apiKey || !imagePart?.data) return { safe: true, flags: [] };

  const model = cleanText(options.geminiModel || process.env.GEMINI_MODEL) || DEFAULT_GEMINI_MODEL;
  const baseUrl =
    cleanText(options.geminiBaseUrl || process.env.GEMINI_BASE_URL) || DEFAULT_GEMINI_BASE_URL;
  const endpoint = `${baseUrl.replace(/\/+$/, "")}/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const itemName = cleanText(context?.itemName);
  const categoryName = cleanText(context?.categoryName);
  const prompt = [
    "You moderate restaurant menu placeholder photos for Iraqi / halal menus.",
    itemName ? `Menu item context: "${itemName}"${categoryName ? ` (${categoryName})` : ""}.` : "",
    "Return ONLY strict JSON, no markdown:",
    '{"safe":true,"flags":[]}',
    "Set safe to false and list flags if the image shows ANY of:",
    "- alcohol: wine, beer, spirits, cocktails, liquor bottles, wine glasses with red/white wine",
    "- pork: bacon, ham, salami, pork ribs, clearly identifiable pork dishes",
    "- inappropriate content for a family halal restaurant menu",
    "- generic fancy dining table scenes dominated by wine glasses or bar drinks",
    "If the image is a normal food/drink photo with none of the above, return safe true.",
  ]
    .filter(Boolean)
    .join("\n");

  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [{ text: prompt }, { inlineData: { mimeType: imagePart.mimeType, data: imagePart.data } }],
          },
        ],
        generationConfig: {
          temperature: 0,
          maxOutputTokens: 256,
        },
      }),
      cache: "no-store",
    });
    const json = await res.json().catch(() => null);
    if (!res.ok) return { safe: true, flags: [] };
    return parseModerationPayload(extractGeminiText(json));
  } catch {
    return { safe: true, flags: [] };
  }
}

/**
 * @param {string} url
 * @param {{ itemName?: string, categoryName?: string, geminiApiKey?: string, geminiModel?: string, geminiBaseUrl?: string, moderationEnabled?: string }} [options]
 * @returns {Promise<{ safe: boolean, flags: string[] }>}
 */
export async function verifyMenuSafeImage(url, options = {}) {
  const raw = cleanText(url);
  if (!raw) return { safe: false, flags: ["empty_url"] };

  if (!isPlaceholderImageModerationEnabled(options)) {
    return { safe: true, flags: [] };
  }

  const cached = readCachedModeration(raw);
  if (cached) return cached;

  const imagePart = await fetchImageBytes(raw);
  if (!imagePart) {
    const result = { safe: false, flags: ["fetch_failed"] };
    writeCachedModeration(raw, result);
    return result;
  }

  const result = await moderateImageWithGemini(
    imagePart,
    { itemName: options.itemName, categoryName: options.categoryName },
    options,
  );
  writeCachedModeration(raw, result);
  return result;
}

export async function isMenuSafeImageUrl(url, options = {}) {
  const result = await verifyMenuSafeImage(url, options);
  return Boolean(result.safe);
}

/** @internal test helper */
export function clearModerationCacheForTests() {
  moderationCache.clear();
}
