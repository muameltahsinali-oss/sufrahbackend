import { buildApiUrl } from "../../api/config";
import {
  diagnoseMallListingIssue,
  diagnoseMenuVisibility,
  diagnoseOrdersIssue,
  diagnoseQrIssue,
  pickDiagnosticFix,
} from "./diagnostics";
import {
  fetchMenuCategories,
  fetchMenuItems,
  resolveCategoryId,
  searchItemsInList,
} from "./menuData";
import { buildProposedAction } from "./toolDefinitions";

function analyticsNavActions(context, locale) {
  const isAr = locale === "ar";
  const base =
    context.audience === "tenant" ? "/tenant-dashboard" : "/dashboard";
  return [
    {
      type: "navigate",
      href: `${base}/analytics`,
      label: isAr ? "فتح لوحة التحليلات" : "Open Analytics Dashboard",
    },
    {
      type: "navigate",
      href: `${base}/analytics?run=1`,
      label: isAr ? "تشغيل تحليل كامل" : "Run Full Analysis",
    },
  ];
}

/**
 * Handle tool calls server-side. Mutating tools become proposed_action.
 */
export async function handleAyanToolCall(call, context, knowledgeArticles, token, locale) {
  const { name, args } = call;

  if (name === "get_menu_summary") {
    return {
      toolResult: {
        menu: context.activeMenu,
        menus_count: context.menus?.length ?? 0,
        plan: context.user?.plan,
        page: context.page,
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

  if (name === "search_items") {
    const menuId = args.menu_id ?? context?.activeMenu?.id;
    if (!menuId || !token) {
      return { toolResult: { error: "No active menu for search." } };
    }
    const items = await fetchMenuItems(token, menuId);
    const results = searchItemsInList(items, args.query, {
      only_unavailable: Boolean(args.only_unavailable),
    });
    context._searchCache = results;
    return {
      toolResult: {
        count: results.length,
        items: results,
        query: args.query || "",
      },
    };
  }

  if (name === "diagnose_menu_visibility") {
    const result = diagnoseMenuVisibility(context);
    const fix = pickDiagnosticFix(result.findings);
    if (fix) context._recommendedFix = fix;
    return { toolResult: { ...result, recommended_fix: fix ? fix.type : null } };
  }

  if (name === "diagnose_qr_issue") {
    const result = diagnoseQrIssue(context);
    const fix = pickDiagnosticFix(result.findings);
    if (fix) context._recommendedFix = fix;
    return { toolResult: { ...result, recommended_fix: fix ? fix.type : null } };
  }

  if (name === "diagnose_orders_issue") {
    const result = diagnoseOrdersIssue(context);
    const fix = pickDiagnosticFix(result.findings);
    if (fix) context._recommendedFix = fix;
    return { toolResult: { ...result, recommended_fix: fix ? fix.type : null } };
  }

  if (name === "diagnose_mall_listing_issue") {
    const result = await diagnoseMallListingIssue(context, token);
    const fix = pickDiagnosticFix(result.findings);
    if (fix) context._recommendedFix = fix;
    return { toolResult: { ...result, recommended_fix: fix ? fix.type : null } };
  }

  if (name === "get_analytics_summary") {
    const menuId = args.menu_id ?? context?.activeMenu?.id;
    const days = Number(args.days) || 30;
    if (!menuId || !token) {
      return { toolResult: { error: "No menu for analytics." } };
    }
    try {
      const insightsRes = await fetch(
        buildApiUrl(
          `/menus/${menuId}/analytics/ai-insights?days=${days}&locale=${locale === "en" ? "en" : "ar"}`,
        ),
        {
          headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
          cache: "no-store",
        },
      );
      const json = await insightsRes.json().catch(() => null);
      const data = json?.data ?? json;
      return {
        toolResult: {
          insights: data,
          days,
          menu_id: menuId,
        },
        suggested_actions: analyticsNavActions(context, locale),
      };
    } catch {
      return { toolResult: { error: "Could not load analytics insights." } };
    }
  }

  if (name === "create_item") {
    const menuId = args.menu_id ?? context?.activeMenu?.id;
    let resolvedCategoryId = args.category_id;
    let resolvedCategoryName = args.category_name;
    if (!resolvedCategoryId && args.category_name && menuId && token) {
      const categories = await fetchMenuCategories(token, menuId);
      resolvedCategoryId = resolveCategoryId(categories, args.category_name);
      resolvedCategoryName = args.category_name;
    }
    const proposed = buildProposedAction(name, args, context, {
      resolvedCategoryId,
      resolvedCategoryName,
    });
    if (proposed) return { proposed_action: proposed };
  }

  if (name === "update_item" && args.item_id && !context?._searchCache) {
    const menuId = args.menu_id ?? context?.activeMenu?.id;
    if (menuId && token) {
      const items = await fetchMenuItems(token, menuId);
      context._searchCache = items.map((i) => ({
        id: i.id,
        name: i.name,
        price: i.price,
        available: i.available,
      }));
    }
  }

  const proposed = buildProposedAction(name, args, context, {
    matchedItem: context?._searchCache?.find((i) => i.id === args.item_id),
  });
  if (proposed) {
    return { proposed_action: proposed };
  }

  return { toolResult: { error: "Unknown or unauthorized tool." } };
}
