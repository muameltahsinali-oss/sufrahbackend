const DEFAULT_BASE_URL = "https://generativelanguage.googleapis.com/v1beta";
const DEFAULT_FALLBACK_MODELS = ["gemini-2.0-flash", "gemini-2.0-flash-lite"];
const RETRY_DELAYS_MS = [500, 1500, 3000];
const MAX_RETRIES_PER_MODEL = 3;

export class GeminiOverloadError extends Error {
  /**
   * @param {string} message
   * @param {{ code?: string, retryable?: boolean, status?: number }} [options]
   */
  constructor(message, options = {}) {
    super(message);
    this.name = "GeminiOverloadError";
    this.code = options.code || "model_overloaded";
    this.retryable = options.retryable !== false;
    this.status = options.status || 503;
  }
}

function cleanText(value) {
  return String(value || "").replace(/\s+/g, " ").trim();
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function parseFallbackModels() {
  const raw = cleanText(process.env.GEMINI_FALLBACK_MODELS);
  if (!raw) return [...DEFAULT_FALLBACK_MODELS];
  return raw
    .split(",")
    .map((m) => m.trim())
    .filter(Boolean);
}

/**
 * @param {number} status
 * @param {object|null} json
 * @param {string} [message]
 */
export function isGeminiRetryableError(status, json, message = "") {
  const code = String(json?.error?.code || json?.error?.status || "").toUpperCase();
  const text = `${message} ${json?.error?.message || ""}`.toLowerCase();

  if (status === 429 || status === 503) return true;
  if (code === "RESOURCE_EXHAUSTED" || code === "UNAVAILABLE") return true;
  if (/high demand|overloaded|capacity|try again later|rate limit|too many requests/.test(text)) {
    return true;
  }
  return false;
}

function buildModelChain(primaryModel) {
  const chain = [primaryModel, ...parseFallbackModels()];
  return [...new Set(chain.filter(Boolean))];
}

/**
 * @param {object} params
 * @param {string} params.apiKey
 * @param {string} params.model
 * @param {string} [params.baseUrl]
 * @param {string} [params.systemInstruction]
 * @param {object[]} params.contents
 * @param {object[]} [params.tools]
 * @param {number} [params.temperature]
 */
async function callGeminiOnce({
  apiKey,
  model,
  baseUrl = DEFAULT_BASE_URL,
  systemInstruction,
  contents,
  tools,
  temperature = 0.4,
}) {
  const normalizedBaseUrl = baseUrl.replace(/\/+$/, "");
  const url = `${normalizedBaseUrl}/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const payload = {
    contents,
    generationConfig: { temperature },
  };

  if (systemInstruction) {
    payload.systemInstruction = { parts: [{ text: systemInstruction }] };
  }

  if (tools?.length) {
    payload.tools = tools;
  }

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    cache: "no-store",
  });

  const json = await res.json().catch(() => null);
  if (!res.ok) {
    const message = json?.error?.message || "Gemini request failed.";
    const err = new Error(message);
    err.status = res.status;
    err.json = json;
    err.retryable = isGeminiRetryableError(res.status, json, message);
    throw err;
  }

  return { json, model };
}

/**
 * Call Gemini with per-model retries and fallback model chain.
 *
 * @param {object} params
 * @returns {Promise<{ json: object, model: string, attempts: number }>}
 */
export async function callGeminiWithResilience(params) {
  const models = buildModelChain(params.model);
  let totalAttempts = 0;
  let lastError = null;

  for (const model of models) {
    for (let attempt = 0; attempt < MAX_RETRIES_PER_MODEL; attempt += 1) {
      totalAttempts += 1;
      try {
        const result = await callGeminiOnce({ ...params, model });
        return { ...result, attempts: totalAttempts };
      } catch (error) {
        lastError = error;
        const retryable = error?.retryable === true;
        const isLastAttemptOnModel = attempt >= MAX_RETRIES_PER_MODEL - 1;
        const isLastModel = model === models[models.length - 1];

        if (!retryable || (isLastAttemptOnModel && isLastModel)) {
          break;
        }

        if (!isLastAttemptOnModel) {
          await sleep(RETRY_DELAYS_MS[attempt] ?? RETRY_DELAYS_MS[RETRY_DELAYS_MS.length - 1]);
        }
      }
    }
  }

  if (lastError?.retryable) {
    throw new GeminiOverloadError(
      "Ayan is temporarily busy. Please try again shortly.",
      { code: "model_overloaded", retryable: true, status: 503 },
    );
  }

  throw lastError || new Error("Gemini request failed.");
}

export function getDefaultGeminiBaseUrl() {
  return cleanText(process.env.GEMINI_BASE_URL) || DEFAULT_BASE_URL;
}
