import { NextResponse } from "next/server";
import { verifyBearerFromRequest } from "../../../../lib/api/serverAuth";
import { callGeminiWithResilience, getDefaultGeminiBaseUrl } from "../../../../lib/ai/geminiClient";
import {
  buildEntityTranslatePrompt,
  buildCategoryTranslatePrompt,
  buildMenuTranslatePrompt,
  buildOptionGroupsTranslatePrompt,
  parseTranslateJson,
} from "../../../../lib/ai/menuTranslateUtils";
import { normalizeAppLocale } from "../../../../lib/i18n/localeUtils";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function jsonError(message, status = 400) {
  return NextResponse.json({ ok: false, message }, { status });
}

function extractGeminiText(payload) {
  const parts = payload?.candidates?.[0]?.content?.parts;
  if (!Array.isArray(parts)) return "";
  return parts
    .map((part) => (typeof part?.text === "string" ? part.text : ""))
    .join("\n")
    .trim();
}

export async function POST(request) {
  const auth = await verifyBearerFromRequest(request);
  if (!auth?.ok) return jsonError("Unauthorized.", 401);

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON body.", 400);
  }

  const scope = String(body?.scope ?? "item");
  const sourceLocale = normalizeAppLocale(body?.source_locale ?? "ar");
  const targetLocales = (Array.isArray(body?.target_locales) ? body.target_locales : ["en", "ku"])
    .map(normalizeAppLocale)
    .filter((l) => l !== sourceLocale);
  const itemFields = Array.isArray(body?.fields)
    ? body.fields.map((f) => String(f)).filter(Boolean)
    : null;

  if (!targetLocales.length) {
    return jsonError("No target locales.", 422);
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return jsonError("Server is missing GEMINI_API_KEY.", 500);

  const prompt =
    scope === "full_menu"
      ? buildMenuTranslatePrompt({
          sourceLocale,
          targetLocales,
          categories: body?.categories ?? [],
          items: body?.items ?? [],
        })
      : scope === "category"
        ? buildCategoryTranslatePrompt({
            sourceLocale,
            targetLocales,
            name: String(body?.entity?.name ?? body?.name ?? ""),
          })
        : scope === "option_groups"
          ? buildOptionGroupsTranslatePrompt({
              sourceLocale,
              targetLocales,
              option_groups: body?.option_groups ?? [],
            })
          : scope === "item_field" || scope === "item"
            ? buildEntityTranslatePrompt({
                sourceLocale,
                targetLocales,
                entity: {
                  name: String(body?.entity?.name ?? ""),
                  description: String(body?.entity?.description ?? ""),
                  contents: String(body?.entity?.contents ?? ""),
                },
                fields: scope === "item_field" ? itemFields : undefined,
              })
            : buildEntityTranslatePrompt({
                sourceLocale,
                targetLocales,
                entity: {
                  name: String(body?.entity?.name ?? ""),
                  description: String(body?.entity?.description ?? ""),
                  contents: String(body?.entity?.contents ?? ""),
                },
              });

  try {
    const { json } = await callGeminiWithResilience({
      apiKey,
      model: process.env.GEMINI_MODEL || "gemini-2.0-flash",
      baseUrl: getDefaultGeminiBaseUrl(),
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      temperature: 0.2,
    });
    const text = extractGeminiText(json);
    if (!text) return jsonError("Empty AI response.", 502);
    const parsed = parseTranslateJson(text);
    return NextResponse.json({ ok: true, data: parsed });
  } catch (error) {
    return jsonError(error?.message || "Translation failed.", error?.status || 500);
  }
}
