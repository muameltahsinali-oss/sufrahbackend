import { buildProposedAction } from "./toolDefinitions";

/**
 * Handle read-only tool calls server-side; mutating tools become proposed_action.
 */
export function handleAyanToolCall(call, context, knowledgeArticles) {
  const { name, args } = call;

  if (name === "get_menu_summary") {
    return {
      toolResult: {
        menu: context.activeMenu,
        menus_count: context.menus?.length ?? 0,
        plan: context.user?.plan,
      },
    };
  }

  if (name === "list_platform_features") {
    const topic = String(args?.topic || "").toLowerCase();
    const filtered = (knowledgeArticles || []).filter((a) => {
      if (!topic) return true;
      const tags = (a.tags || []).map((t) => String(t).toLowerCase());
      return tags.includes(topic) || String(a.title).toLowerCase().includes(topic);
    });
    return {
      toolResult: {
        features: filtered.length ? filtered : knowledgeArticles,
        plan: context.user?.plan,
        role: context.user?.role,
      },
    };
  }

  const proposed = buildProposedAction(name, args, context);
  if (proposed) {
    return { proposed_action: proposed };
  }

  return { toolResult: { error: "Unknown or unauthorized tool." } };
}
