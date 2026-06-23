import { NextResponse } from "next/server";
import {
  checkRateLimit,
  getRequestClientIp,
  rateLimitResponseHeaders,
} from "../../../../../lib/api/rateLimit";
import { verifyBearerFromRequest } from "../../../../../lib/api/serverAuth";
import { assertServerAiQuota } from "../../../../../lib/api/subscriptionApi";
import { buildApiUrl } from "../../../../../lib/api/config";
import { buildAyanContext, hydrateActiveMenuCategories } from "../../../../../lib/ai/ayan/context";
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
import {
  AYAN_HISTORY_LIMIT,
  AYAN_MEMORY_LIMIT,
  classifyAyanIntent,
  detectMenuMutationIntent,
  maxToolIterationsForTier,
  modelForTier,
  toolsEnabledForTier,
} from "../../../../../lib/ai/ayan/intentRouter";
import { getFaqCachedReply, setFaqCachedReply } from "../../../../../lib/ai/ayan/faqCache";
import { estimateContentsTokens } from "../../../../../lib/ai/ayan/tokenEstimate";
import { runAyanFastPath } from "../../../../../lib/ai/ayan/orchestrator";
import { callGeminiWithResilience, GeminiOverloadError } from "../../../../../lib/ai/geminiClient";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const AYAN_ROLES = new Set(["owner", "cashier", "mall_owner", "platform_admin", "sales_rep", "sales_manager"]);
const DEFAULT_MODEL = "gemini-2.5-flash";
const DEFAULT_BASE_URL = "https://generativelanguage.googleapis.com/v1beta";
const RATE_WINDOW_MS = 60 * 60 * 1000;
const RATE_PER_USER = 30;

function cleanText(value) {
  return String(value || "").replace(/\s+/g, " ").trim();
}

function extractGeminiParts(payload) {
  const candidate = payload?.candidates?.[0];
  if (!candidate?.content?.parts?.length) {
    return [];
  }
  return candidate.content.parts;
}

function extractGeminiText(parts) {
  return parts
    .map((part) => (typeof part?.text === "string" ? part.text : ""))
    .join("\n")
    .trim();
}

async function synthesizeToolReply({ apiKey, model, baseUrl, systemInstruction, contents, locale }) {
  const synthesisContents = [
    ...contents,
    {
      role: "user",
      parts: [
        {
          text:
            locale === "ar"
              ? "اكتب رداً نهائياً للمستخدم بالعربية اعتماداً على نتائج الأدوات أعلاه. كن محدداً ولا تستدعِ أدوات جديدة."
              : "Write a final user-facing reply in English based on the tool results above. Be specific and do not call more tools.",
        },
      ],
    },
  ];

  const payload = await callGeminiWithResilience({
    apiKey,
    model,
    baseUrl,
    systemInstruction,
    contents: synthesisContents,
    tools: [],
  });

  return extractGeminiText(extractGeminiParts(payload.json));
}

function jsonError(message, status, extra = {}) {
  const { headers, ...body } = extra;
  return NextResponse.json({ message, ...body }, { status, headers });
}

async function fetchConversationMemory(token, { audience, menuId, sessionId }) {
  try {
    const params = new URLSearchParams({ limit: String(AYAN_MEMORY_LIMIT) });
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

async function callGemini({ apiKey, model, baseUrl, systemInstruction, contents, tools }) {
  const result = await callGeminiWithResilience({
    apiKey,
    model,
    baseUrl,
    systemInstruction,
    contents,
    tools,
  });
  return result.json;
}

async function persistSessionMessages(token, sessionId, message, reply, metadata) {
  if (!sessionId) return;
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
        metadata,
      }),
    });
  } catch {
    // Non-fatal
  }
}

export async function POST(request) {
  const auth = await verifyBearerFromRequest(request, { roles: AYAN_ROLES });
  if (!auth.ok) return jsonError(auth.message, auth.status);

  const ip = getRequestClientIp(request);
  const ipCheck = checkRateLimit({ key: `ayan:ip:${ip}`, limit: 60, windowMs: RATE_WINDOW_MS });
  if (!ipCheck.allowed) {
    return jsonError("Too many requests. Try again later.", 429, {
      headers: rateLimitResponseHeaders(ipCheck, 60),
    });
  }

  const userId = auth.user?.id ?? "unknown";
  const userCheck = checkRateLimit({ key: `ayan:user:${userId}`, limit: RATE_PER_USER, windowMs: RATE_WINDOW_MS });
  if (!userCheck.allowed) {
    return jsonError("Message limit reached. Try again later.", 429, {
      headers: rateLimitResponseHeaders(userCheck, RATE_PER_USER),
    });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return jsonError("Server is missing GEMINI_API_KEY.", 500);

  const token = (request.headers.get("authorization") || "").replace(/^Bearer\s+/i, "").trim();

  let geminiCalls = 0;
  let inputTokensEstimate = 0;

  try {
    const body = await request.json();
    const message = cleanText(body?.message);
    const locale = body?.locale === "en" ? "en" : "ar";
    const audience = cleanText(body?.audience) || String(auth.user?.role || "owner");
    const menuId = body?.menu_id ?? body?.menuId ?? null;
    const history = Array.isArray(body?.history) ? body.history.slice(-AYAN_HISTORY_LIMIT) : [];
    const sessionId = body?.session_id ?? body?.sessionId ?? null;
    const pageContextInput = body?.page_context ?? body?.pageContext ?? null;
    const workflowId = body?.workflow_id ?? body?.workflowId ?? null;
    const wizardEvent = body?.wizard_event ?? body?.wizardEvent ?? null;
    let wizardDraft = mergeWizardDraft(emptyWizardDraft(), body?.wizard_draft ?? body?.wizardDraft ?? {});
    if (wizardEvent) {
      wizardDraft = applyWizardEvent(wizardDraft, wizardEvent);
    }

    if (!message) return jsonError("Message is required.", 400);

    const wizardActive = isWizardDraftActive(wizardDraft);

    const fastPath = await runAyanFastPath({
      message,
      locale,
      token,
      user: auth.user,
      audience,
      menuId,
      pageContextInput,
      workflowId,
      wizardActive,
    });

    if (fastPath) {
      await persistSessionMessages(token, sessionId, message, fastPath.reply, {
        tier: `v2-${fastPath.tier}`,
        path: "fast",
        workflow_id: fastPath.workflowId,
        intent_id: fastPath.intentId,
        card: fastPath.card,
        proposed_action: fastPath.proposed_action,
        suggested_actions: fastPath.suggested_actions,
      });

      return NextResponse.json({
        data: {
          reply: fastPath.reply,
          card: fastPath.card,
          proposed_action: fastPath.proposed_action,
          suggested_actions: fastPath.suggested_actions,
          wizard_ui: null,
          wizard_draft: wizardDraft,
          session_id: sessionId,
        },
        meta: {
          model: "fast-path",
          tier: `v2-${fastPath.tier}`,
          path: "fast",
          workflow_id: fastPath.workflowId,
          intent_id: fastPath.intentId,
          match: fastPath.match,
          gemini_calls: 0,
          input_tokens_estimate: 0,
          faq_cache_hit: false,
        },
      });
    }

    if (!wizardActive) {
      const cachedReply = getFaqCachedReply(message, locale);
      if (cachedReply) {
        await persistSessionMessages(token, sessionId, message, cachedReply, {
          tier: "A",
          faq_cache_hit: true,
        });
        return NextResponse.json({
          data: {
            reply: cachedReply,
            card: null,
            proposed_action: null,
            suggested_actions: [],
            wizard_ui: null,
            wizard_draft: wizardDraft,
            session_id: sessionId,
          },
          meta: {
            model: "faq-cache",
            tier: "A",
            path: "faq",
            gemini_calls: 0,
            input_tokens_estimate: 0,
            faq_cache_hit: true,
          },
        });
      }
    }

    const isOwner = String(auth.user?.role || "").toLowerCase() === "owner";
    if (isOwner) {
      const quota = await assertServerAiQuota(token, "ayan", { consume: false });
      if (!quota.ok) {
        return jsonError(quota.message, quota.status, { code: quota.code });
      }
    }

    const tier = classifyAyanIntent(message, { wizardActive });

    const envModel = cleanText(process.env.GEMINI_MODEL) || DEFAULT_MODEL;
    const model = modelForTier(tier, envModel);
    const baseUrl = cleanText(process.env.GEMINI_BASE_URL) || DEFAULT_BASE_URL;
    const useTools = toolsEnabledForTier(tier);
    const maxToolIterations = maxToolIterationsForTier(tier);
    const includeCategories = wizardActive || tier === "C" || detectMenuMutationIntent(message);

    let context = await buildAyanContext({
      token,
      user: auth.user,
      audience,
      menuId,
      locale,
      pageContextInput,
      includeCategories,
    });
    wizardDraft = sanitizeWizardDraftForApi(wizardDraft);
    context.wizard_draft = wizardActive ? wizardDraft : null;

    if (wizardActive && !includeCategories) {
      context = await hydrateActiveMenuCategories(token, context);
    }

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
      includeCategories,
    });

    const tools = useTools ? getAyanToolDeclarations(context) : [];

    const contents = [
      ...history.map((m) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: String(m.content || "").slice(0, 800) }],
      })),
      { role: "user", parts: [{ text: message }] },
    ];

    inputTokensEstimate += estimateContentsTokens(contents) + estimateContentsTokens(systemPrompt);

    let geminiPayload = await callGemini({
      apiKey,
      model,
      baseUrl,
      systemInstruction: systemPrompt,
      contents,
      tools,
    });
    geminiCalls += 1;

    let parts = extractGeminiParts(geminiPayload);
    let proposedAction = null;
    let suggestedActions = [];
    let wizardUi = null;
    let toolIterations = 0;

    while (useTools && toolIterations < maxToolIterations) {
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

      geminiPayload = await callGemini({
        apiKey,
        model,
        baseUrl,
        systemInstruction: systemPrompt,
        contents,
        tools,
      });
      geminiCalls += 1;
      inputTokensEstimate += estimateContentsTokens(contents);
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
    if (!reply && toolIterations > 0) {
      reply = await synthesizeToolReply({
        apiKey,
        model,
        baseUrl,
        systemInstruction: systemPrompt,
        contents,
        locale,
      });
      geminiCalls += 1;
    }
    if (!reply) return jsonError("Ayan returned an empty response.", 502);

    if (isOwner) {
      const consumeResult = await assertServerAiQuota(token, "ayan", { consume: true });
      if (!consumeResult.ok) {
        return jsonError(consumeResult.message, consumeResult.status, { code: consumeResult.code });
      }
    }

    if (tier === "A" && !proposedAction && !wizardUi) {
      setFaqCachedReply(message, locale, reply);
    }

    await persistSessionMessages(token, sessionId, message, reply, {
      proposed_action: proposedAction,
      suggested_actions: suggestedActions,
      wizard_ui: wizardUi,
      wizard_draft: wizardDraft,
      tier,
      gemini_calls: geminiCalls,
    });

    return NextResponse.json({
      data: {
        reply,
        card: null,
        proposed_action: proposedAction,
        suggested_actions: suggestedActions,
        wizard_ui: wizardUi,
        wizard_draft: wizardDraft,
        session_id: sessionId,
      },
      meta: {
        model,
        tier,
        gemini_calls: geminiCalls,
        input_tokens_estimate: inputTokensEstimate,
        tool_iterations: toolIterations,
        faq_cache_hit: false,
      },
    });
  } catch (error) {
    if (error instanceof GeminiOverloadError) {
      return jsonError(error.message, error.status, {
        code: error.code,
        retryable: error.retryable,
      });
    }
    return jsonError(error?.message || "Chat failed.", 500);
  }
}
