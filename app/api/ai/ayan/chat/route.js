import { NextResponse } from "next/server";
import {
  checkRateLimit,
  getRequestClientIp,
  rateLimitResponseHeaders,
} from "../../../../../lib/api/rateLimit";
import { verifyBearerFromRequest } from "../../../../../lib/api/serverAuth";
import { assertServerAiQuota } from "../../../../../lib/api/subscriptionApi";
import { buildApiUrl } from "../../../../../lib/api/config";
import { buildAyanContext } from "../../../../../lib/ai/ayan/context";
import { fetchKnowledgeForPrompt, formatKnowledgeForPrompt } from "../../../../../lib/ai/ayan/knowledge";
import { buildAyanSystemPrompt } from "../../../../../lib/ai/ayan/prompts";
import { getAyanToolDeclarations, parseFunctionCall } from "../../../../../lib/ai/ayan/toolDefinitions";
import {
  applyWizardEvent,
  emptyWizardDraft,
  isWizardDraftActive,
  mergeWizardDraft,
  sanitizeWizardDraftForApi,
} from "../../../../../lib/ai/ayan/menuWizard.shared";
import { handleAyanToolCall } from "../../../../../lib/ai/ayan/tools";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const AYAN_ROLES = new Set(["owner", "cashier", "mall_owner", "platform_admin", "sales_rep", "sales_manager"]);
const DEFAULT_MODEL = "gemini-2.5-flash";
const DEFAULT_BASE_URL = "https://generativelanguage.googleapis.com/v1beta";
const RATE_WINDOW_MS = 60 * 60 * 1000;
const RATE_PER_USER = 30;
const MAX_TOOL_ITERATIONS = 6;

function cleanText(value) {
  return String(value || "").replace(/\s+/g, " ").trim();
}

function extractGeminiParts(payload) {
  return payload?.candidates?.[0]?.content?.parts || [];
}

function extractGeminiText(parts) {
  return parts
    .map((part) => (typeof part?.text === "string" ? part.text : ""))
    .join("\n")
    .trim();
}

function jsonError(message, status, extraHeaders = {}) {
  return NextResponse.json({ message }, { status, headers: extraHeaders });
}

async function fetchConversationMemory(token, { audience, menuId, sessionId }) {
  try {
    const params = new URLSearchParams({ limit: "24" });
    if (audience) params.set("audience", audience);
    if (menuId) params.set("menu_id", String(menuId));
    if (sessionId) params.set("exclude_session_id", String(sessionId));

    const res = await fetch(buildApiUrl(`/support/chat-memory?${params}`), {
      headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
      cache: "no-store",
    });
    const json = await res.json().catch(() => null);
    if (!res.ok) return [];
    return Array.isArray(json?.data) ? json.data : [];
  } catch {
    return [];
  }
}

async function fetchExtraPrompt(token) {
  try {
    const res = await fetch(buildApiUrl("/support/settings"), {
      headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
      cache: "no-store",
    });
    const json = await res.json().catch(() => null);
    if (!res.ok) return "";
    return json?.data?.ayan_system_prompt_extra || "";
  } catch {
    return "";
  }
}

async function callGemini({ apiKey, model, baseUrl, contents, tools }) {
  const normalizedBaseUrl = baseUrl.replace(/\/+$/, "");
  const url = `${normalizedBaseUrl}/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const payload = {
    contents,
    generationConfig: { temperature: 0.4 },
  };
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
    throw new Error(json?.error?.message || "Gemini request failed.");
  }
  return json;
}

export async function POST(request) {
  const auth = await verifyBearerFromRequest(request, { roles: AYAN_ROLES });
  if (!auth.ok) return jsonError(auth.message, auth.status);

  const ip = getRequestClientIp(request);
  const ipCheck = checkRateLimit({ key: `ayan:ip:${ip}`, limit: 60, windowMs: RATE_WINDOW_MS });
  if (!ipCheck.allowed) {
    return jsonError("Too many requests. Try again later.", 429, rateLimitResponseHeaders(ipCheck, 60));
  }

  const userId = auth.user?.id ?? "unknown";
  const userCheck = checkRateLimit({ key: `ayan:user:${userId}`, limit: RATE_PER_USER, windowMs: RATE_WINDOW_MS });
  if (!userCheck.allowed) {
    return jsonError("Message limit reached. Try again later.", 429, rateLimitResponseHeaders(userCheck, RATE_PER_USER));
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return jsonError("Server is missing GEMINI_API_KEY.", 500);

  const token = (request.headers.get("authorization") || "").replace(/^Bearer\s+/i, "").trim();

  if (String(auth.user?.role || "").toLowerCase() === "owner") {
    const quota = await assertServerAiQuota(token, "ayan", { consume: true });
    if (!quota.ok) {
      return jsonError(quota.message, quota.status);
    }
  }

  try {
    const body = await request.json();
    const message = cleanText(body?.message);
    const locale = body?.locale === "en" ? "en" : "ar";
    const audience = cleanText(body?.audience) || String(auth.user?.role || "owner");
    const menuId = body?.menu_id ?? body?.menuId ?? null;
    const history = Array.isArray(body?.history) ? body.history.slice(-12) : [];
    const sessionId = body?.session_id ?? body?.sessionId ?? null;
    const pageContextInput = body?.page_context ?? body?.pageContext ?? null;
    const wizardEvent = body?.wizard_event ?? body?.wizardEvent ?? null;
    let wizardDraft = mergeWizardDraft(emptyWizardDraft(), body?.wizard_draft ?? body?.wizardDraft ?? null);
    if (wizardEvent) {
      wizardDraft = applyWizardEvent(wizardDraft, wizardEvent);
    }

    if (!message) return jsonError("Message is required.", 400);

    const context = await buildAyanContext({
      token,
      user: auth.user,
      audience,
      menuId,
      locale,
      pageContextInput,
    });
    wizardDraft = sanitizeWizardDraftForApi(wizardDraft);
    context.wizard_draft = isWizardDraftActive(wizardDraft) ? wizardDraft : null;

    const [knowledgeArticles, extraPrompt, conversationMemory] = await Promise.all([
      fetchKnowledgeForPrompt({ token, audience, locale }),
      fetchExtraPrompt(token),
      fetchConversationMemory(token, { audience, menuId, sessionId }),
    ]);
    const knowledgeText = formatKnowledgeForPrompt(knowledgeArticles);

    const systemPrompt = buildAyanSystemPrompt({
      locale,
      context,
      knowledgeText,
      extraPrompt,
      conversationMemory,
    });

    const tools = getAyanToolDeclarations(context);
    const model = cleanText(process.env.GEMINI_MODEL) || DEFAULT_MODEL;
    const baseUrl = cleanText(process.env.GEMINI_BASE_URL) || DEFAULT_BASE_URL;

    const contents = [
      { role: "user", parts: [{ text: systemPrompt }] },
      { role: "model", parts: [{ text: locale === "ar" ? "فهمت. أنا أيان، جاهز للمساعدة." : "Understood. I am Ayan, ready to help." }] },
      ...history.map((m) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: String(m.content || "") }],
      })),
      { role: "user", parts: [{ text: message }] },
    ];

    let geminiPayload = await callGemini({ apiKey, model, baseUrl, contents, tools });
    let parts = extractGeminiParts(geminiPayload);
    let proposedAction = null;
    let suggestedActions = [];
    let wizardUi = null;
    let toolIterations = 0;

    while (toolIterations < MAX_TOOL_ITERATIONS) {
      const fnPart = parts.find((p) => p?.functionCall);
      if (!fnPart) break;

      const call = parseFunctionCall(fnPart);
      if (!call) break;

      const result = await handleAyanToolCall(call, context, knowledgeArticles, token, locale);

      if (result.suggested_actions?.length) {
        suggestedActions = result.suggested_actions;
      }

      if (result.wizard_ui) {
        wizardUi = result.wizard_ui;
      }

      if (result.proposed_action) {
        proposedAction = result.proposed_action;
        break;
      }

      contents.push({ role: "model", parts: [fnPart] });
      contents.push({
        role: "user",
        parts: [
          {
            functionResponse: {
              name: call.name,
              response: result.toolResult,
            },
          },
        ],
      });

      geminiPayload = await callGemini({ apiKey, model, baseUrl, contents, tools });
      parts = extractGeminiParts(geminiPayload);
      toolIterations += 1;
    }

    if (!proposedAction && context._recommendedFix) {
      proposedAction = context._recommendedFix;
    }

    let reply = extractGeminiText(parts);
    if (proposedAction && !reply) {
      reply =
        locale === "ar"
          ? "وجدت مشكلة محتملة وأستطيع إصلاحها بعد تأكيدك. راجع التفاصيل ثم اضغط تأكيد."
          : "I found a likely issue and can fix it after you confirm. Review the details and press Confirm.";
    }
    if (!reply) return jsonError("Ayan returned an empty response.", 502);

    if (sessionId) {
      try {
        await fetch(buildApiUrl(`/support/chat-sessions/${sessionId}/messages`), {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ role: "user", content: message }),
        });
        await fetch(buildApiUrl(`/support/chat-sessions/${sessionId}/messages`), {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            role: "assistant",
            content: reply,
            metadata: {
              proposed_action: proposedAction,
              suggested_actions: suggestedActions,
              wizard_ui: wizardUi,
              wizard_draft: wizardDraft,
            },
          }),
        });
      } catch {
        // Non-fatal
      }
    }

    return NextResponse.json({
      data: {
        reply,
        proposed_action: proposedAction,
        suggested_actions: suggestedActions,
        wizard_ui: wizardUi,
        wizard_draft: wizardDraft,
        session_id: sessionId,
      },
      meta: { model },
    });
  } catch (error) {
    return jsonError(error?.message || "Chat failed.", 500);
  }
}
