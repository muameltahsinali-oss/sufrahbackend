import { fetchMenuRecord } from "./menuData";
import { validateDeliveryConfiguration } from "../../menu/deliveryZones.js";

function asBool(value, fallback = true) {
  if (typeof value === "boolean") return value;
  if (value === 0 || value === "0" || value === "false") return false;
  if (value === 1 || value === "1" || value === "true") return true;
  return fallback;
}

function subscriptionHealthy(user) {
  if (typeof user?.is_entitled === "boolean") return user.is_entitled;
  const status = String(user?.subscription_status || "active").toLowerCase();
  if (status === "expired") return false;
  return ["active", "trialing"].includes(status);
}

function buildFinding(severity, code, message, fixAction = null) {
  return { severity, code, message, fix_action: fixAction };
}

export function diagnoseMenuVisibility(context) {
  const findings = [];
  const menu = context?.activeMenu;
  const user = context?.user;

  if (!menu) {
    findings.push(
      buildFinding("error", "no_active_menu", "No active menu found. Create or select a menu first."),
    );
    return { findings, summary: "no_menu" };
  }

  if (!subscriptionHealthy(user)) {
    findings.push(
      buildFinding(
        "warning",
        "subscription_inactive",
        `Subscription status is ${user?.subscription_status}. Some features may be limited.`,
      ),
    );
  }

  if (!menu.slug) {
    findings.push(buildFinding("error", "missing_slug", "Menu public slug is missing — the menu cannot be shared."));
  }

  const accepting = asBool(menu.settings?.accepting_orders, true);
  if (!accepting) {
    findings.push(
      buildFinding(
        "error",
        "orders_disabled",
        "Accepting orders is disabled — guests may see the menu as closed.",
        {
          type: "toggle_accepting_orders",
          menu_id: menu.id,
          payload: { accepting_orders: true },
          preview: {
            before: { accepting_orders: false },
            after: { accepting_orders: true },
          },
        },
      ),
    );
  }

  if (menu.schedule_closed) {
    findings.push(
      buildFinding(
        "warning",
        "outside_hours",
        "Current time is outside configured operating hours.",
      ),
    );
  }

  return {
    findings,
    summary: findings.some((f) => f.severity === "error") ? "issues_found" : "ok",
    menu: { id: menu.id, name: menu.name, slug: menu.slug, accepting_orders: accepting },
  };
}

export function diagnoseQrIssue(context) {
  const base = diagnoseMenuVisibility(context);
  const menu = context?.activeMenu;
  const findings = [...base.findings];

  if (menu?.slug) {
    findings.push(
      buildFinding("info", "slug_ok", `Public slug is set: ${menu.slug}. QR should resolve correctly.`),
    );
  } else {
    findings.push(buildFinding("error", "qr_no_slug", "Cannot generate a reliable QR without a menu slug."));
  }

  return { ...base, findings, focus: "qr" };
}

export function diagnoseOrdersIssue(context) {
  const base = diagnoseMenuVisibility(context);
  const menu = context?.activeMenu;
  const findings = [...base.findings];

  if (menu && menu.mode && !["online", "both"].includes(String(menu.mode).toLowerCase())) {
    findings.push(
      buildFinding(
        "warning",
        "order_mode_off",
        `Menu mode is "${menu.mode}" — online ordering may be disabled.`,
      ),
    );
  }

  return { ...base, findings, focus: "orders" };
}

export function diagnoseDeliveryConfiguration(context) {
  const isAr = context?.locale !== "en";
  const menu = context?.activeMenu;
  const findings = [];

  if (!menu) {
    findings.push(
      buildFinding(
        "error",
        "no_active_menu",
        isAr ? "لا توجد قائمة نشطة." : "No active menu found.",
      ),
    );
    return { findings, summary: "no_menu", focus: "delivery" };
  }

  const result = validateDeliveryConfiguration(menu.settings ?? {}, context?.locale ?? "ar");
  findings.push(...result.findings);

  return {
    findings,
    summary: result.summary,
    focus: "delivery",
    menu: { id: menu.id, name: menu.name },
  };
}

export async function diagnoseMallListingIssue(context, token) {
  const findings = [];
  const menu = context?.activeMenu;

  if (context.audience === "mall" || context.user?.role === "mall_owner") {
    const overview = context.mall;
    if (!overview?.restaurants_count) {
      findings.push(buildFinding("warning", "no_restaurants", "No restaurants linked to this mall yet."));
    }
    return { findings, summary: findings.length ? "issues_found" : "ok", focus: "mall_admin" };
  }

  if (!menu) {
    findings.push(buildFinding("error", "no_menu", "No menu to diagnose for mall listing."));
    return { findings, summary: "no_menu", focus: "mall_tenant" };
  }

  if (!menu.is_mall_restaurant) {
    findings.push(
      buildFinding("info", "not_mall_restaurant", "This menu is not linked to a mall."),
    );
  }

  if (menu.is_mall_restaurant && token) {
    const full = await fetchMenuRecord(token, menu.id);
    const malls = full?.malls ?? full?.mall ?? [];
    const mallList = Array.isArray(malls) ? malls : malls ? [malls] : [];
    if (!mallList.length) {
      findings.push(
        buildFinding("error", "mall_link_missing", "Mall linkage not found for this restaurant menu."),
      );
    }
    if (full?.status && String(full.status).toLowerCase() !== "active") {
      findings.push(
        buildFinding("warning", "restaurant_inactive", `Restaurant status is ${full.status}.`),
      );
    }
  }

  return {
    findings,
    summary: findings.some((f) => f.severity === "error") ? "issues_found" : "ok",
    focus: "mall_tenant",
  };
}

export function pickDiagnosticFix(findings) {
  const fixable = (findings || []).find((f) => f.fix_action);
  if (!fixable?.fix_action) return null;
  return {
    type: fixable.fix_action.type,
    menu_id: fixable.fix_action.menu_id,
    item_id: fixable.fix_action.item_id,
    payload: fixable.fix_action.payload,
    preview: fixable.fix_action.preview,
    label: fixable.code,
    diagnostic: true,
  };
}
