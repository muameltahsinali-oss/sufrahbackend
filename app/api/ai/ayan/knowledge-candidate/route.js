import { NextResponse } from "next/server";
import { verifyBearerFromRequest } from "../../../../../lib/api/serverAuth";
import { buildApiUrl } from "../../../../../lib/api/config";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ADMIN_ROLES = new Set(["platform_admin"]);

function stripJsonFence(raw) {
  const text = String(raw || "").trim();
  if (!text.startsWith("```")) return text;
  return text.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "").trim();
}

export async function POST(request) {
  const auth = await verifyBearerFromRequest(request, { roles: ADMIN_ROLES });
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
    const ticketId = body?.ticket_id;
    if (!ticketId) {
      return NextResponse.json({ message: "ticket_id is required." }, { status: 400 });
    }

    const ticketRes = await fetch(buildApiUrl(`/admin/ayan/tickets`), {
      headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
      cache: "no-store",
    });
    const ticketJson = await ticketRes.json().catch(() => null);
    const tickets = ticketJson?.data ?? [];
    const ticket = tickets.find((t) => Number(t.id) === Number(ticketId));
    if (!ticket) {
      return NextResponse.json({ message: "Ticket not found." }, { status: 404 });
    }

    const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
    const baseUrl = (process.env.GEMINI_BASE_URL || "https://generativelanguage.googleapis.com/v1beta").replace(
      /\/+$/,
      "",
    );
    const url = `${baseUrl}/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

    const prompt = [
      "Create a knowledge base article draft from this resolved support ticket.",
      "Return strict JSON only:",
      '{"title":"","body":"","tags":[],"audiences":["owner"],"locale":"ar"}',
      "Ticket:",
      JSON.stringify({
        subject: ticket.subject,
        message: ticket.message,
        admin_reply: ticket.admin_reply,
        audience: ticket.audience,
      }),
    ].join("\n");

    const geminiRes = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: "application/json", temperature: 0.3 },
      }),
      cache: "no-store",
    });
    const geminiJson = await geminiRes.json().catch(() => null);
    if (!geminiRes.ok) {
      return NextResponse.json({ message: "Gemini failed." }, { status: 502 });
    }

    const text = stripJsonFence(
      geminiJson?.candidates?.[0]?.content?.parts?.map((p) => p.text).join("") || "",
    );
    let draft;
    try {
      draft = JSON.parse(text);
    } catch {
      return NextResponse.json({ message: "Invalid Gemini JSON." }, { status: 502 });
    }

    const storeRes = await fetch(buildApiUrl("/admin/ayan/knowledge-candidates"), {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        ticket_id: ticketId,
        title: draft.title || ticket.subject,
        body: draft.body || ticket.admin_reply || ticket.message,
        tags: draft.tags || [],
        audiences: draft.audiences || [ticket.audience || "owner"],
        locale: draft.locale || "ar",
        status: "pending",
      }),
    });
    const stored = await storeRes.json().catch(() => ({}));
    if (!storeRes.ok) {
      return NextResponse.json({ message: stored?.message || "Could not store candidate." }, { status: 500 });
    }

    return NextResponse.json({ data: stored?.data ?? stored });
  } catch (error) {
    return NextResponse.json({ message: error?.message || "Failed." }, { status: 500 });
  }
}
