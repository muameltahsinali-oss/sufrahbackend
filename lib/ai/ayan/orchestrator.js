import { buildAyanContext } from "./context";
import { resolveIntent } from "./router/resolveIntent";
import { runWorkflow } from "./workflows";

/**
 * Tier 0–2 fast path — no Gemini, no quota consumption.
 * Returns null when message should fall through to free AI (Tier 3).
 *
 * @param {object} params
 */
export async function runAyanFastPath({
  message,
  locale = "ar",
  token,
  user,
  audience,
  menuId,
  pageContextInput,
  workflowId = null,
  wizardActive = false,
}) {
  if (wizardActive) return null;

  const resolved = resolveIntent(message, locale, { workflowId });
  if (!resolved || resolved.tier >= 3) return null;

  const context = await buildAyanContext({
    token,
    user,
    audience,
    menuId,
    locale,
    pageContextInput,
    includeCategories: false,
  });

  const result = await runWorkflow(resolved.workflowId, {
    context,
    token,
    locale,
    message,
  });

  if (!result) return null;

  return {
    intentId: resolved.intentId,
    workflowId: resolved.workflowId,
    tier: resolved.tier,
    match: resolved.match,
    confidence: resolved.confidence,
    reply: result.reply,
    card: result.card || null,
    proposed_action: result.proposed_action || null,
    suggested_actions: result.suggested_actions || [],
    path: "fast",
  };
}
