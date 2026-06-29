import { NextResponse } from "next/server";
import { verifyBearerFromRequest } from "../../../../lib/api/serverAuth";
import { resolvePlaceholderImagesBatch } from "../../../../lib/ai/placeholderImages.server";
import { isSmartPlaceholderImagesEnabled } from "../../../../lib/ai/placeholderImages.shared";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_ITEMS = 48;

function jsonError(message, status = 400) {
  return NextResponse.json({ ok: false, message }, { status });
}

export async function POST(request) {
  const auth = await verifyBearerFromRequest(request);
  if (!auth.ok) return jsonError(auth.message, auth.status);

  if (!isSmartPlaceholderImagesEnabled()) {
    return NextResponse.json(
      { ok: false, disabled: true, message: "Smart placeholder images are temporarily disabled." },
      { status: 503 },
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON body.", 400);
  }

  const items = Array.isArray(body?.items) ? body.items : [];
  if (!items.length) return jsonError("At least one item is required.", 400);
  if (items.length > MAX_ITEMS) {
    return jsonError(`Too many items. Maximum is ${MAX_ITEMS}.`, 400);
  }

  const normalized = items
    .map((entry) => ({
      name: String(entry?.name || "").trim(),
      category: String(entry?.category || "").trim(),
    }))
    .filter((entry) => entry.name);

  const data = await resolvePlaceholderImagesBatch(normalized, {
    pexelsApiKey: process.env.PEXELS_API_KEY,
    geminiApiKey: process.env.GEMINI_API_KEY,
    geminiModel: process.env.GEMINI_MODEL,
    geminiBaseUrl: process.env.GEMINI_BASE_URL,
  });

  const sources = data.reduce((acc, row) => {
    const key = row?.source || "stock";
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});

  return NextResponse.json({
    ok: true,
    data: data.map(({ name, category, image }) => ({ name, category, image })),
    meta: {
      count: data.length,
      sources,
      provider: process.env.GEMINI_API_KEY
        ? process.env.PEXELS_API_KEY
          ? "pexels+gemini+stock"
          : "gemini+stock"
        : process.env.PEXELS_API_KEY
          ? "pexels+stock"
          : "stock",
    },
  });
}
