import { NextResponse } from "next/server";
import { verifyBearerFromRequest } from "../../../../lib/api/serverAuth";
import { resolvePlaceholderImagesBatch } from "../../../../lib/ai/placeholderImages.server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_ITEMS = 48;

function jsonError(message, status = 400) {
  return NextResponse.json({ ok: false, message }, { status });
}

export async function POST(request) {
  const auth = await verifyBearerFromRequest(request);
  if (!auth.ok) return jsonError(auth.message, auth.status);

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
  });

  return NextResponse.json({
    ok: true,
    data,
    meta: {
      count: data.length,
      provider: process.env.PEXELS_API_KEY ? "pexels+fallback" : "fallback",
    },
  });
}
