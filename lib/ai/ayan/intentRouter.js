/**
 * Rule-based intent tier for Ayan cost routing.
 * A = simple FAQ/how-to (no tools, cheaper model)
 * B = diagnostics/analytics (tools, capped iterations)
 * C = menu wizard (full model + tools)
 */

const TIER_C_PATTERNS = [
  /إنشاء\s*قائمة|قائمة\s*جديد|create\s*(a\s*)?menu|new\s*menu|menu\s*wizard/i,
  /معالج\s*القائمة|menu\s*wizard/i,
];

const TIER_B_PATTERNS = [
  /تشخيص|diagnos|مشكلة|problem|issue|لا\s*يعمل|not\s*work|broken/i,
  /qr|رمز|رابط\s*القائمة|public\s*menu|link/i,
  /طلبات|orders|order/i,
  /تحليل|analytics|performance|أداء|مبيعات|revenue/i,
  /أكثر\s*صنف|الأكثر|top\s*view|most\s*view|مشاهد|views|popular|best\s*sell/i,
  /توصيات|recommendation|فرص|risks?/i,
  /qr\s*scan|مسح/i,
  /مول|mall/i,
];

/** Menu item/category CRUD commands must use tools (not Tier A). */
const MENU_MUTATION_PATTERNS = [
  /(?:أضف|اضف|احذف|حذف|عدّل|عدل|غيّر|غير|سمّ|سمي|انشئ|أنشئ|create|add|delete|remove|update|rename)/i,
  /(?:صنف|صنوف|أصناف|اصناف|تصنيف|تصنيفات|قسم|أقسام|category|categories|item|items|menu\s*item)/i,
];

/**
 * @param {string} message
 */
export function detectMenuMutationIntent(message) {
  const text = String(message || "").trim();
  if (!text) return false;
  const hasVerb = MENU_MUTATION_PATTERNS[0].test(text);
  const hasNoun = MENU_MUTATION_PATTERNS[1].test(text);
  return hasVerb && hasNoun;
}

const TIER_A_PATTERNS = [
  /كيف|how\s*to|how\s*do|what\s*is|ما\s*هو|ما\s*هي|أين|where|when|متى/i,
  /سعر|price|pricing|فوتر|billing|اشتراك|subscription|trial|تجرب/i,
  /قالب|template|إعداد|setting|help|مساعد/i,
];

export const AYAN_TIER_MODELS = {
  A: "gemini-2.0-flash-lite",
  B: "gemini-2.0-flash",
  C: "gemini-2.5-flash",
};

export const AYAN_HISTORY_LIMIT = 6;
export const AYAN_MEMORY_LIMIT = 10;
export const AYAN_MAX_TOOL_ITERATIONS = 3;

/**
 * @param {string} message
 * @param {{ wizardActive?: boolean }} [options]
 * @returns {"A"|"B"|"C"}
 */
export function classifyAyanIntent(message, options = {}) {
  const text = String(message || "").trim();
  if (!text) return "A";

  if (options.wizardActive) return "C";

  if (TIER_C_PATTERNS.some((re) => re.test(text))) return "C";
  if (detectMenuMutationIntent(text)) return "B";
  if (TIER_B_PATTERNS.some((re) => re.test(text))) return "B";
  if (TIER_A_PATTERNS.some((re) => re.test(text))) return "A";

  return text.length < 80 ? "A" : "B";
}

/**
 * @param {"A"|"B"|"C"} tier
 * @param {string} [envModel]
 */
export function modelForTier(tier, envModel) {
  if (envModel) return envModel;
  return AYAN_TIER_MODELS[tier] || AYAN_TIER_MODELS.A;
}

/**
 * @param {"A"|"B"|"C"} tier
 */
export function toolsEnabledForTier(tier) {
  return tier !== "A";
}

/**
 * @param {"A"|"B"|"C"} tier
 */
export function maxToolIterationsForTier(tier) {
  if (tier === "A") return 0;
  if (tier === "C") return AYAN_MAX_TOOL_ITERATIONS;
  return AYAN_MAX_TOOL_ITERATIONS;
}
