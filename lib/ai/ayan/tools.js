import { buildApiUrl } from "../../api/config";
import {
  diagnoseMallListingIssue,
  diagnoseMenuVisibility,
  diagnoseOrdersIssue,
  diagnoseQrIssue,
  pickDiagnosticFix,
} from "./diagnostics";
import {
  countItemsInCategory,
  fetchMenuCategories,
  fetchMenuItems,
  pickDefaultCategoryId,
  resolveCategoryById,
  resolveCategoryId,
  resolveItemId,
  searchItemsInList,
} from "./menuData";
import {
  buildWizardReview,
  mergeWizardDraft,
  validateWizardForCreate,
} from "./menuWizard.shared";
import { getTemplateCatalogForWizard, getTemplatePreviewDetail } from "./templateCatalogTool";
import { buildProposedAction } from "./toolDefinitions";
import { canCreateMenu } from "../../permissions";

function analyticsNavActions(context, locale) {
  const isAr = locale === "ar";
  const base =
    context.audience === "mall"
      ? "/mall-dashboard"
      : context.audience === "tenant"
        ? "/tenant-dashboard"
        : "/dashboard";
  const analyticsPath =
    context.audience === "mall"
      ? `${base}/analytics`
      : context.audience === "tenant"
        ? base
        : `${base}/analytics`;
  return [
    {
      type: "navigate",
      href: analyticsPath,
      label: isAr ? "فتح لوحة التحليلات" : "Open Analytics Dashboard",
    },
    {
      type: "navigate",
      href:
        context.audience === "mall"
          ? `${base}/analytics?run=1`
          : context.audience === "tenant"
            ? base
            : `${base}/analytics?run=1`,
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
      const headers = { Authorization: `Bearer ${token}`, Accept: "application/json" };
      const analyticsRes = await fetch(
        buildApiUrl(`/menus/${menuId}/analytics?days=${days}`),
        { headers, cache: "no-store" },
      );
      const analyticsJson = await analyticsRes.json().catch(() => null);
      const analytics = analyticsRes.ok ? analyticsJson?.data ?? analyticsJson : null;

      let insights = null;
      try {
        const insightsRes = await fetch(
          buildApiUrl(
            `/menus/${menuId}/analytics/ai-insights?days=${days}&locale=${locale === "en" ? "en" : "ar"}`,
          ),
          { headers, cache: "no-store" },
        );
        const insightsJson = await insightsRes.json().catch(() => null);
        if (insightsRes.ok) {
          insights = insightsJson?.data ?? insightsJson;
        }
      } catch {
        // AI insights are optional; raw analytics still answers view-count questions.
      }

      return {
        toolResult: {
          days,
          menu_id: menuId,
          kpi: analytics?.kpi ?? null,
          most_viewed: Array.isArray(analytics?.products?.most_viewed)
            ? analytics.products.most_viewed.slice(0, 5)
            : [],
          best_selling: Array.isArray(analytics?.products?.best_selling)
            ? analytics.products.best_selling.slice(0, 5)
            : [],
          insights,
          analytics_error: analytics ? null : "Could not load menu analytics.",
        },
        suggested_actions: analyticsNavActions(context, locale),
      };
    } catch {
      return { toolResult: { error: "Could not load analytics insights." } };
    }
  }

  if (name === "get_template_catalog") {
    const businessType = String(args.business_type || context?.wizard_draft?.business_type || "");
    const catalog = getTemplateCatalogForWizard(context.user, businessType);
    const recommended = catalog.templates.find((t) => t.id === catalog.recommended_id);
    return {
      toolResult: catalog,
      wizard_ui: {
        type: "template_catalog",
        templates: catalog.templates,
        recommended_id: catalog.recommended_id,
        recommendation_text: recommended
          ? {
              id: recommended.id,
              name: recommended.name,
              reason: recommended.recommendedFor,
            }
          : null,
      },
    };
  }

  if (name === "get_template_preview") {
    const templateId = String(args.template_id || args.template || "");
    const preview = getTemplatePreviewDetail(templateId, context.user, locale);
    return {
      toolResult: preview,
      wizard_ui: {
        type: "template_preview",
        preview,
      },
    };
  }

  if (name === "create_menu_wizard") {
    const draft = mergeWizardDraft(context.wizard_draft, {
      name: args.name,
      business_type: args.business_type,
      template: args.template,
      primary_color: args.primary_color,
      logo_url: args.logo_url,
      cover_url: args.cover_url,
      create_starter_categories: args.create_starter_categories,
      categories: args.categories,
      create_starter_items: args.create_starter_items,
      starter_items: args.starter_items,
      step: "review",
    });

    const validation = validateWizardForCreate(draft);
    if (!validation.ok) {
      return { toolResult: { error: "incomplete_wizard", missing: validation.errors, draft } };
    }

    const menuGate = canCreateMenu(context.user, context.menu_count ?? context.menus?.length ?? 0);
    if (!menuGate.allowed) {
      return {
        toolResult: {
          error: "menu_limit",
          message:
            locale === "ar"
              ? "وصلت للحد الأقصى من القوائم في خطتك. رقِّ خطتك لإنشاء قائمة جديدة."
              : "You reached your plan menu limit. Upgrade to create another menu.",
        },
      };
    }

    const review = buildWizardReview(draft, locale);
    const proposed = buildProposedAction("create_menu_wizard", args, context, {
      wizardDraft: draft,
      review,
    });
    if (proposed) {
      proposed.menu_count = context.menu_count ?? context.menus?.length ?? 0;
      return {
        proposed_action: proposed,
        wizard_ui: { type: "wizard_review", draft, review },
      };
    }
  }

  if (name === "list_categories") {
    const menuId = args.menu_id ?? context?.activeMenu?.id;
    if (!menuId || !token) {
      return { toolResult: { error: "No active menu for categories." } };
    }
    const categories = await fetchMenuCategories(token, menuId);
    context._categoryCache = categories;
    return {
      toolResult: {
        count: categories.length,
        categories: categories.map((c) => ({ id: c.id, name: c.name })),
      },
    };
  }

  if (name === "create_item") {
    const menuId = args.menu_id ?? context?.activeMenu?.id;
    if (!menuId || !token) {
      return { toolResult: { error: "No active menu for create_item." } };
    }

    if (!context._categoryCache?.length) {
      context._categoryCache = await fetchMenuCategories(token, menuId);
    }

    let resolvedCategoryId = args.category_id ?? null;
    let resolvedCategoryName = args.category_name ?? null;

    if (!resolvedCategoryId && args.category_name) {
      resolvedCategoryId = resolveCategoryId(context._categoryCache, args.category_name);
      resolvedCategoryName = args.category_name;
    }

    if (!resolvedCategoryId) {
      resolvedCategoryId = pickDefaultCategoryId(context._categoryCache);
      if (resolvedCategoryId) {
        const cat = resolveCategoryById(context._categoryCache, resolvedCategoryId);
        resolvedCategoryName = cat?.name ?? null;
      }
    }

    if (!resolvedCategoryId) {
      return {
        toolResult: {
          error: "missing_category",
          message:
            locale === "ar"
              ? "يجب تحديد تصنيف للصنف. استخدم list_categories أو أنشئ تصنيفاً أولاً."
              : "A category is required. Use list_categories or create a category first.",
          categories: context._categoryCache.map((c) => ({ id: c.id, name: c.name })),
        },
      };
    }

    const proposed = buildProposedAction(name, args, context, {
      resolvedCategoryId,
      resolvedCategoryName,
    });
    if (proposed) return { proposed_action: proposed };
  }

  if (name === "update_item" || name === "delete_item") {
    const menuId = args.menu_id ?? context?.activeMenu?.id;
    if (!menuId || !token) {
      return { toolResult: { error: "No active menu." } };
    }

    let itemId = args.item_id ?? null;
    let matchedItem = context?._searchCache?.find((i) => i.id === itemId) ?? null;

    if (!itemId && (args.item_name || args.name)) {
      const query = args.item_name || args.name;
      if (!context._searchCache?.length) {
        const items = await fetchMenuItems(token, menuId);
        context._searchCache = searchItemsInList(items, query);
      }
      itemId = resolveItemId(context._searchCache, query);
      matchedItem = context._searchCache?.find((i) => i.id === itemId) ?? null;
    }

    if (itemId && !matchedItem) {
      const items = await fetchMenuItems(token, menuId);
      const found = items.find((i) => String(i.id) === String(itemId));
      if (found) {
        matchedItem = {
          id: found.id,
          name: found.name,
          price: found.price,
          available: found.available,
          category_id: found.category_id,
          description: found.description || "",
        };
        context._searchCache = [matchedItem];
      }
    }

    if (!itemId) {
      return {
        toolResult: {
          error: "item_not_found",
          message:
            locale === "ar"
              ? "لم أجد الصنف. استخدم search_items للبحث أولاً."
              : "Item not found. Use search_items first.",
        },
      };
    }

    let resolvedCategoryId = args.category_id ?? null;
    let beforeCategoryName = null;
    let afterCategoryName = null;

    if (name === "update_item" && (args.category_id || args.category_name)) {
      const categories =
        context._categoryCache ||
        (await fetchMenuCategories(token, menuId));
      context._categoryCache = categories;
      if (args.category_id) {
        resolvedCategoryId = args.category_id;
      } else if (args.category_name) {
        resolvedCategoryId = resolveCategoryId(categories, args.category_name);
      }
      const beforeCat = matchedItem?.category_id
        ? resolveCategoryById(categories, matchedItem.category_id)
        : null;
      const afterCat = resolvedCategoryId ? resolveCategoryById(categories, resolvedCategoryId) : null;
      beforeCategoryName = beforeCat?.name ?? null;
      afterCategoryName = afterCat?.name ?? args.category_name ?? null;
    }

    const proposed = buildProposedAction(
      name,
      { ...args, item_id: itemId },
      context,
      {
        matchedItem,
        resolvedCategoryId,
        beforeCategoryName,
        afterCategoryName,
      },
    );
    if (proposed) return { proposed_action: proposed };
  }

  if (name === "create_category") {
    const proposed = buildProposedAction(name, args, context);
    if (proposed) return { proposed_action: proposed };
  }

  if (name === "update_category" || name === "delete_category") {
    const menuId = args.menu_id ?? context?.activeMenu?.id;
    if (!menuId || !token) {
      return { toolResult: { error: "No active menu." } };
    }

    const categories =
      context._categoryCache ||
      (await fetchMenuCategories(token, menuId));
    context._categoryCache = categories;

    let categoryId = args.category_id ?? null;
    let matchedCategory = resolveCategoryById(categories, categoryId);

    if (!categoryId && args.category_name) {
      categoryId = resolveCategoryId(categories, args.category_name);
      matchedCategory = resolveCategoryById(categories, categoryId);
    }

    if (!categoryId) {
      return {
        toolResult: {
          error: "category_not_found",
          message:
            locale === "ar"
              ? "لم أجد التصنيف. استخدم list_categories."
              : "Category not found. Use list_categories.",
        },
      };
    }

    if (name === "delete_category") {
      const items = await fetchMenuItems(token, menuId);
      const itemCount = countItemsInCategory(items, categoryId);
      if (itemCount > 0) {
        return {
          toolResult: {
            error: "category_has_items",
            item_count: itemCount,
            message:
              locale === "ar"
                ? `التصنيف يحتوي على ${itemCount} صنف. انقل الأصناف أو احذفها أولاً.`
                : `Category has ${itemCount} item(s). Move or delete them first.`,
          },
        };
      }
    }

    const proposed = buildProposedAction(
      name,
      { ...args, category_id: categoryId },
      context,
      { matchedCategory, itemCount: 0 },
    );
    if (proposed) return { proposed_action: proposed };
  }

  const proposed = buildProposedAction(name, args, context, {
    matchedItem: context?._searchCache?.find((i) => i.id === args.item_id),
  });
  if (proposed) {
    return { proposed_action: proposed };
  }

  return { toolResult: { error: "Unknown or unauthorized tool." } };
}
