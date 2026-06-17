import { NextResponse } from "next/server";
import {
  checkRateLimit,
  getMenuPhotoRateLimits,
  getRequestClientIp,
  rateLimitResponseHeaders,
} from "../../../../lib/api/rateLimit";
import { verifyBearerFromRequest } from "../../../../lib/api/serverAuth";
import { assertServerAiQuota } from "../../../../lib/api/subscriptionApi";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_FILES = 6;
const MAX_FILE_SIZE_BYTES = 8 * 1024 * 1024;
const DEFAULT_MODEL = "gemini-2.5-flash";
const DEFAULT_BASE_URL = "https://generativelanguage.googleapis.com/v1beta";

function cleanText(value) {
  return String(value || "").replace(/\s+/g, " ").trim();
}

function normalizeLocale(value) {
  const next = String(value || "").toLowerCase().trim();
  return next === "ar" ? "ar" : "en";
}

function buildPrompt({ locale, hint }) {
  const language = locale === "ar" ? "Arabic" : "English";
  const optionalHint = cleanText(hint);
  return [
    `You are extracting a restaurant menu from one or more photos. Respond in ${language}.`,
    "Return strict JSON only. No markdown. No code fences.",
    "JSON shape:",
    "{",
    '  "menu_name_suggestion": "string",',
    '  "categories": [',
    '    { "name": "string", "items": [ { "name": "string", "price": 0, "variants": [ { "name": "string", "price": 0 } ] } ] }',
    "  ],",
    '  "identity": {',
    '    "primaryColor": "#RRGGBB or empty string",',
    '    "secondaryColor": "#RRGGBB or empty string",',
    '    "accentColor": "#RRGGBB or empty string",',
    '    "fontFamily": "system|inter|serif|mono or empty string"',
    "  }",
    "}",
    "Rules:",
    "- Preserve dish names as written when possible. Do not invent many items.",
    "- If one dish has sizes/types (small, medium, large, family), return ONE item with variants — never separate items per size.",
    "- Example: {name:'Burger', price:8000, variants:[{name:'Small',price:8000},{name:'Large',price:10000}]}.",
    "- Price must be a number only; if missing, estimate realistic IQD price.",
    "- Keep categories concise and non-empty.",
    "- If a color/font is unknown, return empty string.",
    optionalHint ? `User hint: ${optionalHint}` : "",
  ]
    .filter(Boolean)
    .join("\n");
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

function jsonError(message, status, extraHeaders = {}) {
  return NextResponse.json({ message }, { status, headers: extraHeaders });
}

async function readImagePart(file) {
  if (!(file instanceof File)) return null;
  if (!String(file.type || "").startsWith("image/")) return null;
  if (!Number.isFinite(file.size) || file.size <= 0 || file.size > MAX_FILE_SIZE_BYTES) return null;
  const bytes = await file.arrayBuffer();
  return {
    inlineData: {
      mimeType: file.type,
      data: Buffer.from(bytes).toString("base64"),
    },
  };
}

export async function POST(request) {
  const auth = await verifyBearerFromRequest(request);
  if (!auth.ok) return jsonError(auth.message, auth.status);

  const authHeader = request.headers.get("authorization") || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
  const ownerId = request.headers.get("x-safrah-owner-id") || request.headers.get("X-Safrah-Owner-Id") || "";
  const impersonationToken =
    request.headers.get("x-safrah-impersonation-token") ||
    request.headers.get("X-Safrah-Impersonation-Token") ||
    "";
  const quota = await assertServerAiQuota(token, "photo_import", {
    consume: true,
    ownerId: ownerId || undefined,
    impersonationToken: impersonationToken || undefined,
  });
  if (!quota.ok) {
    return jsonError(quota.message, quota.status);
  }

  const limits = getMenuPhotoRateLimits();
  const ip = getRequestClientIp(request);
  const ipCheck = checkRateLimit({
    key: `menu-photo:ip:${ip}`,
    limit: limits.perIp,
    windowMs: limits.windowMs,
  });
  if (!ipCheck.allowed) {
    return jsonError("Too many photo requests from this network. Try again later.", 429, rateLimitResponseHeaders(ipCheck, limits.perIp));
  }

  const userId = auth.user?.id ?? "unknown";
  const userCheck = checkRateLimit({
    key: `menu-photo:user:${userId}`,
    limit: limits.perUser,
    windowMs: limits.windowMs,
  });
  if (!userCheck.allowed) {
    return jsonError("Too many photo requests for your account. Try again later.", 429, rateLimitResponseHeaders(userCheck, limits.perUser));
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return jsonError("Server is missing GEMINI_API_KEY.", 500);

  try {
    const form = await request.formData();
    const locale = normalizeLocale(form.get("locale"));
    const hint = cleanText(form.get("hint"));
    const imagesFromArray = form.getAll("images");
    const imageSingle = form.get("image");
    const files = [...imagesFromArray, imageSingle].filter(Boolean).slice(0, MAX_FILES);
    if (!files.length) return jsonError("At least one image is required.", 400);

    const imageParts = [];
    for (const file of files) {
      const part = await readImagePart(file);
      if (!part) continue;
      imageParts.push(part);
    }
    if (!imageParts.length) return jsonError("No valid image files were provided.", 400);

    const model = cleanText(process.env.GEMINI_MODEL) || DEFAULT_MODEL;
    const baseUrl = cleanText(process.env.GEMINI_BASE_URL) || DEFAULT_BASE_URL;
    const normalizedBaseUrl = baseUrl.replace(/\/+$/, "");
    const url = `${normalizedBaseUrl}/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const payload = {
      contents: [
        {
          role: "user",
          parts: [{ text: buildPrompt({ locale, hint }) }, ...imageParts],
        },
      ],
      generationConfig: {
        responseMimeType: "application/json",
      },
    };

    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      cache: "no-store",
    });
    const json = await res.json().catch(() => null);
    if (!res.ok) {
      const message = json?.error?.message || "Gemini request failed.";
      return jsonError(message, res.status || 500);
    }

    const text = stripCodeFence(extractGeminiText(json));
    if (!text) return jsonError("Gemini returned an empty response.", 502);

    let parsed;
    try {
      parsed = JSON.parse(text);
    } catch {
      return jsonError("Gemini did not return valid JSON.", 502);
    }

    return NextResponse.json({
      data: parsed,
      meta: {
        model,
        imageCount: imageParts.length,
      },
    });
  } catch (error) {
    return jsonError(error?.message || "Photo parsing failed.", 500);
  }
}
