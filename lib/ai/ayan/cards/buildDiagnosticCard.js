const SEVERITY_LABELS = {
  ar: { error: "خطأ", warning: "تنبيه", info: "معلومة" },
  en: { error: "Error", warning: "Warning", info: "Info" },
};

const FINDING_MESSAGES = {
  no_active_menu: {
    ar: "لا توجد قائمة نشطة. أنشئ قائمة أو اختر واحدة أولاً.",
    en: "No active menu found. Create or select a menu first.",
  },
  subscription_inactive: {
    ar: "حالة الاشتراك غير نشطة — بعض الميزات قد تكون محدودة.",
    en: "Subscription is inactive — some features may be limited.",
  },
  missing_slug: {
    ar: "الرابط العام للقائمة مفقود — لا يمكن مشاركة القائمة.",
    en: "Menu public slug is missing — the menu cannot be shared.",
  },
  orders_disabled: {
    ar: "استقبال الطلبات معطّل — قد تظهر القائمة مغلقة للزوار.",
    en: "Accepting orders is disabled — guests may see the menu as closed.",
  },
  outside_hours: {
    ar: "الوقت الحالي خارج ساعات العمل المحددة.",
    en: "Current time is outside configured operating hours.",
  },
  slug_ok: {
    ar: "الرابط العام مضبوط — QR يجب أن يعمل بشكل صحيح.",
    en: "Public slug is set — QR should resolve correctly.",
  },
  qr_no_slug: {
    ar: "لا يمكن إنشاء QR موثوق بدون رابط عام للقائمة.",
    en: "Cannot generate a reliable QR without a menu slug.",
  },
  order_mode_off: {
    ar: "وضع القائمة لا يدعم الطلبات الإلكترونية.",
    en: "Menu mode does not support online ordering.",
  },
  no_restaurants: {
    ar: "لا توجد مطاعم مرتبطة بهذا المول بعد.",
    en: "No restaurants linked to this mall yet.",
  },
  no_menu: {
    ar: "لا توجد قائمة للتشخيص.",
    en: "No menu to diagnose.",
  },
  not_mall_restaurant: {
    ar: "هذه القائمة غير مرتبطة بمول.",
    en: "This menu is not linked to a mall.",
  },
  mall_link_missing: {
    ar: "لم يُعثر على ربط المول لهذا المطعم.",
    en: "Mall linkage not found for this restaurant menu.",
  },
  restaurant_inactive: {
    ar: "حالة المطعم غير نشطة.",
    en: "Restaurant status is inactive.",
  },
};

function localizeFinding(finding, locale) {
  const isAr = locale !== "en";
  const msg = FINDING_MESSAGES[finding.code];
  return {
    severity: finding.severity,
    code: finding.code,
    message: msg ? (isAr ? msg.ar : msg.en) : finding.message,
    fix_action: finding.fix_action || null,
  };
}

function actionFromFix(fix, locale) {
  if (!fix) return null;
  const isAr = locale !== "en";
  const labels = {
    toggle_accepting_orders: isAr ? "تفعيل استقبال الطلبات" : "Enable order acceptance",
    update_item: isAr ? "إصلاح الصنف" : "Fix item",
  };
  return {
    type: fix.type,
    label: labels[fix.type] || fix.label || fix.type,
    proposed_action: {
      type: fix.type,
      menu_id: fix.menu_id,
      item_id: fix.item_id,
      payload: fix.payload,
      preview: fix.preview,
      diagnostic: true,
    },
  };
}

/**
 * @param {object} diagnosticResult - from diagnostics.js
 * @param {string} locale
 * @param {{ focus?: string }} [options]
 */
export function buildDiagnosticCard(diagnosticResult, locale, options = {}) {
  const isAr = locale !== "en";
  const findings = (diagnosticResult?.findings || []).map((f) => localizeFinding(f, locale));
  const labels = SEVERITY_LABELS[isAr ? "ar" : "en"];
  const hasError = findings.some((f) => f.severity === "error");
  const hasWarning = findings.some((f) => f.severity === "warning");

  let status = "ok";
  if (hasError) status = "issues_found";
  else if (hasWarning) status = "warnings";
  else if (diagnosticResult?.summary === "no_menu") status = "no_menu";

  const fixable = findings.find((f) => f.fix_action);
  const primaryAction = fixable ? actionFromFix(fixable.fix_action, locale) : null;

  const titles = {
    ok: isAr ? "كل شيء يبدو جيداً" : "Everything looks good",
    issues_found: isAr ? "وجدت مشاكل" : "Issues found",
    warnings: isAr ? "تنبيهات" : "Warnings",
    no_menu: isAr ? "لا توجد قائمة" : "No menu",
  };

  return {
    type: "diagnostic",
    title: titles[status] || titles.ok,
    status,
    focus: options.focus || diagnosticResult?.focus || null,
    findings: findings.map((f) => ({
      severity: f.severity,
      severity_label: labels[f.severity] || f.severity,
      code: f.code,
      message: f.message,
    })),
    actions: primaryAction ? [primaryAction] : [],
    menu: diagnosticResult?.menu
      ? { id: diagnosticResult.menu.id, name: diagnosticResult.menu.name, slug: diagnosticResult.menu.slug }
      : null,
  };
}

export function diagnosticReplyText(card, locale) {
  const isAr = locale !== "en";
  if (!card?.findings?.length) {
    return isAr ? "لم أجد مشاكل واضحة في إعدادات قائمتك." : "I did not find obvious issues in your menu setup.";
  }
  const lines = card.findings.map((f) => `• ${f.message}`);
  const header = isAr ? `${card.title}:` : `${card.title}:`;
  return [header, ...lines].join("\n");
}
