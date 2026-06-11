import { NextResponse } from "next/server";
import { verifyBearerFromRequest } from "../../../../../lib/api/serverAuth";
import { buildApiUrl } from "../../../../../lib/api/config";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const AYAN_ROLES = new Set(["owner", "cashier", "mall_owner", "platform_admin", "sales_rep", "sales_manager"]);
const DEFAULT_MODEL = "gemini-2.5-flash";

function cleanText(value) {
  return String(value || "").replace(/\s+/g, " ").trim();
}

async function suggestSubject(apiKey, model, locale, snapshot) {
  const lang = locale === "en" ? "English" : "Arabic";
  const baseUrl = (process.env.GEMINI_BASE_URL || "https://generativelanguage.googleapis.com/v1beta").replace(
    /\/+$/,
    "",
  );
  const url = `${baseUrl}/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const prompt = [
    `Generate a short support ticket subject in ${lang} (max 80 chars) summarizing this conversation.`,
    "Return plain text only, no quotes.",
    JSON.stringify(snapshot.slice(-10)),
  ].join("\n");

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.2 },
    }),
    cache: "no-store",
  });
  const json = await res.json().catch(() => null);
  const text = json?.candidates?.[0]?.content?.parts?.map((p) => p.text).join("") || "";
  return cleanText(text).slice(0, 200) || (locale === "ar" ? "طلب دعم من Ayan" : "Support request from Ayan");
}

export async function POST(request) {
  const auth = await verifyBearerFromRequest(request, { roles: AYAN_ROLES });
  if (!auth.ok) {
    return NextResponse.json({ message: auth.message }, { status: auth.status });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ message: "Server is missing GEMINI_API_KEY." }, { status: 500 });
  }

  const token = (request.headers.get("authorization") || "").replace(/^Bearer\s+/i, "").trim();

  try {
    const body = await request.json();
    const locale = body?.locale === "en" ? "en" : "ar";
    const audience = cleanText(body?.audience) || String(auth.user?.role || "owner");
    const menuId = body?.menu_id ?? null;
    const messages = Array.isArray(body?.messages) ? body.messages.slice(-10) : [];
    const pageContext = body?.page_context ?? null;

    const snapshot = messages.map((m) => ({
      role: m.role,
      content: String(m.content || "").slice(0, 500),
    }));

    const model = cleanText(process.env.GEMINI_MODEL) || DEFAULT_MODEL;
    const subject = await suggestSubject(apiKey, model, locale, snapshot);

    const messageBody = [
      locale === "ar" ? "تحويل من محادثة Ayan:" : "Escalated from Ayan chat:",
      "",
      ...snapshot.map((m) => `${m.role}: ${m.content}`),
      "",
      pageContext ? `Page: ${JSON.stringify(pageContext)}` : "",
      `Plan: ${auth.user?.plan || "free"}`,
      `Role: ${auth.user?.role || ""}`,
    ]
      .filter(Boolean)
      .join("\n")
      .slice(0, 5000);

    const ticketRes = await fetch(buildApiUrl("/support/tickets"), {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        audience,
        menu_id: menuId,
        subject,
        message: messageBody,
        contact_phone: auth.user?.phone,
        contact_email: auth.user?.email,
        metadata: {
          source: "ayan_handoff",
          conversation_snapshot: snapshot,
          page_context: pageContext,
          user_id: auth.user?.id,
          role: auth.user?.role,
          plan: auth.user?.plan,
        },
      }),
    });

    const ticketJson = await ticketRes.json().catch(() => ({}));
    if (!ticketRes.ok) {
      return NextResponse.json(
        { message: ticketJson?.message || "Could not create support ticket." },
        { status: ticketRes.status || 500 },
      );
    }

    return NextResponse.json({
      data: {
        ticket: ticketJson?.data ?? ticketJson,
        subject,
      },
    });
  } catch (error) {
    return NextResponse.json({ message: error?.message || "Handoff failed." }, { status: 500 });
  }
}
