import {
  diagnoseMenuVisibility,
  diagnoseOrdersIssue,
  diagnoseQrIssue,
  diagnoseDeliveryConfiguration,
  pickDiagnosticFix,
} from "../diagnostics";
import {
  buildDiagnosticCard,
  diagnosticReplyText,
} from "../cards/buildDiagnosticCard";
import {
  buildAnalyticsCard,
  analyticsReplyText,
} from "../cards/buildAnalyticsCard";
import {
  buildStaticCard,
  staticReplyText,
} from "../cards/buildStaticCard";
import { analyticsNavActions, fetchMenuAnalytics } from "./analyticsFetch";

async function runDiagnostic(workflowId, { context, locale }) {
  let result;
  if (workflowId === "diagnose_menu_visibility") {
    result = diagnoseMenuVisibility(context);
  } else if (workflowId === "diagnose_orders_issue") {
    result = diagnoseOrdersIssue(context);
  } else if (workflowId === "diagnose_qr_issue") {
    result = diagnoseQrIssue(context);
  } else if (workflowId === "diagnose_delivery_configuration") {
    result = diagnoseDeliveryConfiguration(context);
  } else {
    return null;
  }

  const card = buildDiagnosticCard(result, locale, { focus: result.focus });
  const fix = pickDiagnosticFix(result.findings);
  const proposed_action = fix || (card.actions[0]?.proposed_action ?? null);

  return {
    reply: diagnosticReplyText(card, locale),
    card,
    proposed_action,
    suggested_actions: [],
  };
}

async function runStatic(workflowId, { context, locale }) {
  const card = buildStaticCard(workflowId, context, locale);
  if (!card) return null;

  return {
    reply: staticReplyText(card, locale),
    card,
    proposed_action: null,
    suggested_actions: card.actions.map((a) => ({
      type: a.type,
      href: a.href,
      label: a.label,
    })),
  };
}

async function runAnalytics(workflowId, { context, token, locale }) {
  const menuId = context?.activeMenu?.id;
  if (!menuId || !token) {
    const isAr = locale !== "en";
    return {
      reply: isAr ? "اختر قائمة نشطة لعرض التحليلات." : "Select an active menu to view analytics.",
      card: null,
      proposed_action: null,
      suggested_actions: [],
    };
  }

  const { analytics, error } = await fetchMenuAnalytics(
    token,
    menuId,
    30,
    context?.user?.id,
  );

  if (!analytics) {
    const isAr = locale !== "en";
    return {
      reply: isAr ? "تعذّر تحميل التحليلات حالياً." : error || "Could not load analytics right now.",
      card: null,
      proposed_action: null,
      suggested_actions: analyticsNavActions(context, locale),
    };
  }

  const focus = workflowId === "analytics_most_viewed"
    ? "most_viewed"
    : workflowId === "analytics_sales_tips"
      ? "sales_tips"
      : "summary";
  const card = buildAnalyticsCard(analytics, locale, { focus });

  return {
    reply: analyticsReplyText(card, locale),
    card,
    proposed_action: null,
    suggested_actions: analyticsNavActions(context, locale),
  };
}

const WORKFLOWS = {
  diagnose_menu_visibility: runDiagnostic,
  diagnose_orders_issue: runDiagnostic,
  diagnose_qr_issue: runDiagnostic,
  diagnose_delivery_configuration: runDiagnostic,
  static_share_qr: runStatic,
  static_download_qr: runStatic,
  static_current_plan: runStatic,
  analytics_most_viewed: runAnalytics,
  analytics_summary: runAnalytics,
  analytics_sales_tips: runAnalytics,
};

/**
 * @param {string} workflowId
 * @param {object} params
 */
export async function runWorkflow(workflowId, params) {
  const runner = WORKFLOWS[workflowId];
  if (!runner) return null;
  return runner(workflowId, params);
}

export function getWorkflowIds() {
  return Object.keys(WORKFLOWS);
}
