import { getPageContextHints } from "./pageContext";

const MEMORY_SNIPPET_MAX = 200;
const MEMORY_MESSAGE_LIMIT = 10;

function formatConversationMemory(messages = []) {
  if (!Array.isArray(messages) || !messages.length) return "";
  return messages
    .slice(-MEMORY_MESSAGE_LIMIT)
    .map((m) => `${m.role === "assistant" ? "Ayan" : "User"}: ${String(m.content || "").slice(0, MEMORY_SNIPPET_MAX)}`)
    .join("\n");
}

/** Slim JSON for system prompt — omit heavy menu fields when not needed. */
export function slimContextForPrompt(context, { includeCategories = false } = {}) {
  const menus = Array.isArray(context?.menus)
    ? context.menus.map((m) => ({ id: m.id, name: m.name }))
    : [];

  let activeMenu = null;
  if (context?.activeMenu) {
    const am = context.activeMenu;
    activeMenu = {
      id: am.id,
      name: am.name,
      slug: am.slug,
      template: am.template,
      mode: am.mode,
      settings: am.settings,
      schedule_closed: am.schedule_closed,
      total_categories: am.total_categories,
      total_items: am.total_items,
    };
    if (includeCategories && Array.isArray(am.categories)) {
      activeMenu.categories = am.categories.map((c) => ({ id: c.id, name: c.name }));
    }
  }

  return {
    user: context.user,
    audience: context.audience,
    permissions: context.permissions,
    page: context.page,
    menus,
    activeMenu,
    mall: context.mall,
    menu_count: context.menu_count,
    wizard_draft: context.wizard_draft || null,
  };
}

export function buildAyanSystemPrompt({
  locale,
  context,
  knowledgeText,
  extraPrompt,
  conversationMemory = [],
  includeCategories = false,
}) {
  const lang = locale === "en" ? "English" : "Arabic";
  const name = context?.user?.name || "there";
  const pageHints = getPageContextHints(context?.page, locale);
  const slim = slimContextForPrompt(context, { includeCategories });

  return [
    `You are Ayan (أيان), the Tawlah (طاولة) operational AI copilot. Respond in ${lang}.`,
    `The user's name is ${name}. Be concise, helpful, and accurate.`,
    "Rules:",
    "- Only describe platform features using the knowledge base below or the user context JSON.",
    "- If you do not know something, say so and suggest human support via Talk To Human Support.",
    "- Never invent subscription details, prices, or features not in context.",
    "- For menu/item/settings changes, use tools — mutating tools require user confirmation.",
    "- For visibility/order/QR/mall issues, run the appropriate diagnose_* tool first.",
    "- For item lookup in large menus, use search_items instead of guessing.",
    "- Before update_item or delete_item, call search_items unless item_id is already known from context.",
    "- Before create_item, call list_categories or pass category_name; never guess category_id or item_id.",
    "- If create_item has no category and only one category exists, it will use that category automatically.",
    "- If a category is missing for create_item, propose create_category first or ask the user.",
    "- When deleting a category that still has items, warn the user or suggest moving items first.",
    "- For performance questions, use get_analytics_summary (do not invent metrics).",
    "- Respect permissions in context.permissions; refuse unauthorized actions politely.",
    "- Use context.page to tailor answers to the user's current dashboard page.",
    "- Format replies as plain text: short paragraphs and bullet lines starting with • only.",
    "- Do NOT use markdown asterisks (**bold**) or numbered markdown lists.",
    "- If conversation_memory is provided, use it to stay consistent with prior important topics.",
    context?.permissions?.can_create_menu_wizard
      ? [
          "Menu creation wizard (owner only):",
          "- ONLY start this wizard when the user explicitly asks to create a new menu.",
          "- Do NOT assume menu creation from unrelated messages (age, greetings, jokes, support, items, analytics, etc.).",
          "- If wizard_draft.active is false or null, ignore menu wizard entirely and answer normally.",
          "- When wizard is active, guide step-by-step: name → business_type → template (get_template_catalog) → branding → categories → items → review → create_menu_wizard.",
          "- Never treat random user text as a menu name unless they are clearly answering the menu name question.",
          "- Use create_menu_wizard only at review with a complete draft; never create without confirmation.",
        ].join("\n")
      : context?.user?.role === "mall_owner"
        ? "Mall owners cannot create restaurant menus here. Direct them to mall restaurant onboarding in the mall dashboard."
        : "",
    pageHints ? `Page hint: ${pageHints}` : "",
    "",
    "User context (JSON):",
    JSON.stringify(slim),
    "",
    knowledgeText ? `Knowledge base:\n${knowledgeText}` : "",
    conversationMemory.length
      ? `Conversation memory (recent important messages from prior chats):\n${formatConversationMemory(conversationMemory)}`
      : "",
    extraPrompt ? `Additional instructions:\n${extraPrompt}` : "",
  ]
    .filter(Boolean)
    .join("\n");
}
