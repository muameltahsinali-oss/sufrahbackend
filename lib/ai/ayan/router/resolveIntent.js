import { normalizeAyanText } from "./normalize";
import { AYAN_INTENTS } from "./intents";

const FUZZY_THRESHOLD = 0.85;

function levenshtein(a, b) {
  const m = a.length;
  const n = b.length;
  if (!m) return n;
  if (!n) return m;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i += 1) dp[i][0] = i;
  for (let j = 0; j <= n; j += 1) dp[0][j] = j;
  for (let i = 1; i <= m; i += 1) {
    for (let j = 1; j <= n; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

function similarity(a, b) {
  if (!a || !b) return 0;
  if (a === b) return 1;
  const maxLen = Math.max(a.length, b.length);
  if (!maxLen) return 1;
  return 1 - levenshtein(a, b) / maxLen;
}

function includesPhrase(normalized, phrase) {
  const p = normalizeAyanText(phrase);
  if (!p) return false;
  return normalized === p || normalized.includes(p) || p.includes(normalized);
}

const WORKFLOW_TO_INTENT = Object.fromEntries(
  AYAN_INTENTS.map((intent) => [intent.workflowId, intent]),
);

/**
 * @param {string} message
 * @param {string} locale
 * @param {{ workflowId?: string }} [options]
 */
export function resolveIntent(message, locale = "ar", options = {}) {
  if (options.workflowId && WORKFLOW_TO_INTENT[options.workflowId]) {
    const intent = WORKFLOW_TO_INTENT[options.workflowId];
    return {
      intentId: intent.id,
      workflowId: intent.workflowId,
      tier: intent.tier,
      match: "workflow",
      confidence: 1,
    };
  }

  const normalized = normalizeAyanText(message);
  if (!normalized) return null;

  for (const intent of AYAN_INTENTS) {
    for (const phrase of intent.exact || []) {
      if (includesPhrase(normalized, phrase)) {
        return {
          intentId: intent.id,
          workflowId: intent.workflowId,
          tier: intent.tier,
          match: "exact",
          confidence: 1,
        };
      }
    }
  }

  for (const intent of AYAN_INTENTS) {
    for (const phrase of intent.synonyms || []) {
      if (includesPhrase(normalized, phrase)) {
        return {
          intentId: intent.id,
          workflowId: intent.workflowId,
          tier: intent.tier,
          match: "synonym",
          confidence: 0.95,
        };
      }
    }
  }

  let best = null;
  for (const intent of AYAN_INTENTS) {
    const candidates = [...(intent.exact || []), ...(intent.synonyms || [])];
    for (const phrase of candidates) {
      const score = similarity(normalized, normalizeAyanText(phrase));
      if (score >= FUZZY_THRESHOLD && (!best || score > best.confidence)) {
        best = {
          intentId: intent.id,
          workflowId: intent.workflowId,
          tier: intent.tier,
          match: "fuzzy",
          confidence: score,
        };
      }
    }
  }

  return best;
}
