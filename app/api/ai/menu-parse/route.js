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

const DEFAULT_MODEL = "gemini-2.5-flash";
const DEFAULT_BASE_URL = "https://generativelanguage.googleapis.com/v1beta";
const MAX_TRANSCRIPT_LEN = 6000;
const MIN_TRANSCRIPT_LEN = 8;

function cleanText(value) {
  return String(value || "").replace(/\s+/g, " ").trim();
}

function normalizeLocale(value) {
  const next = String(value || "").toLowerCase().trim();
  if (next === "ar" || next === "ku") return "ar";
  return "en";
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

function modelCandidates() {
  const primary = cleanText(process.env.GEMINI_MODEL) || DEFAULT_MODEL;
  const fallbacks = String(process.env.GEMINI_FALLBACK_MODELS || "")
    .split(",")
    .map((m) => cleanText(m))
    .filter(Boolean);
  return [...new Set([primary, ...fallbacks])];
}

async function callGemini({ apiKey, baseUrl, model, prompt }) {
  const normalizedBaseUrl = baseUrl.replace(/\/+$/, "");
  const url = `${normalizedBaseUrl}/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.2,
        responseMimeType: "application/json",
      },
    }),
    cache: "no-store",
  });
  const json = await res.json().catch(() => null);
  return { res, json };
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

  const quota = await assertServerAiQuota(token, "voice_import", {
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
    key: `menu-parse:ip:${ip}`,
    limit: limits.perIp,
    windowMs: limits.windowMs,
  });
  if (!ipCheck.allowed) {
    return jsonError(
      "Too many voice import requests from this network. Try again later.",
      429,
      rateLimitResponseHeaders(ipCheck, limits.perIp),
    );
  }

  const userId = auth.user?.id ?? "unknown";
  const userCheck = checkRateLimit({
    key: `menu-parse:user:${userId}`,
    limit: limits.perUser,
    windowMs: limits.windowMs,
  });
  if (!userCheck.allowed) {
    return jsonError(
      "Too many voice import requests for your account. Try again later.",
      429,
      rateLimitResponseHeaders(userCheck, limits.perUser),
    );
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return jsonError("Server is missing GEMINI_API_KEY.", 500);

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON body.", 400);
  }

  const transcript = cleanText(body?.transcript);
  if (transcript.length < MIN_TRANSCRIPT_LEN) {
    return jsonError(`Transcript must be at least ${MIN_TRANSCRIPT_LEN} characters.`, 422);
  }
  if (transcript.length > MAX_TRANSCRIPT_LEN) {
    return jsonError(`Transcript must be at most ${MAX_TRANSCRIPT_LEN} characters.`, 422);
  }

  const locale = normalizeLocale(body?.locale);
  const baseUrl = cleanText(process.env.GEMINI_BASE_URL) || DEFAULT_BASE_URL;
  const models = modelCandidates();

  let lastError = "Gemini request failed.";
  for (const model of models) {
    try {
      const { res, json } = await callGemini({
        apiKey,
        baseUrl,
        model,
        prompt: transcript,
      });

      if (!res.ok) {
        lastError = json?.error?.message || `Gemini request failed (${res.status}).`;
        const retryable = res.status === 429 || res.status >= 500;
        if (retryable && model !== models[models.length - 1]) continue;
        return jsonError(lastError, res.status || 502);
      }

      const text = stripCodeFence(extractGeminiText(json));
      if (!text) {
        lastError = "Gemini returned an empty response.";
        if (model !== models[models.length - 1]) continue;
        return jsonError(lastError, 502);
      }

      let parsed;
      try {
        parsed = JSON.parse(text);
      } catch {
        lastError = "Gemini did not return valid JSON.";
        if (model !== models[models.length - 1]) continue;
        return jsonError(lastError, 502);
      }

      return NextResponse.json({
        ok: true,
        data: parsed,
        meta: { model, locale },
      });
    } catch (error) {
      lastError = error?.message || "Voice parsing failed.";
      if (model !== models[models.length - 1]) continue;
    }
  }

  return jsonError(lastError, 502);
}
