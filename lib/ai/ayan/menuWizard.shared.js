/**
 * Shared menu creation wizard data and helpers (server + client).
 */

export const BUSINESS_TYPES = [
  { id: "restaurant", labelEn: "Restaurant", labelAr: "مطعم" },
  { id: "cafe", labelEn: "Cafe", labelAr: "مقهى" },
  { id: "bakery", labelEn: "Bakery", labelAr: "مخبز" },
  { id: "fast_food", labelEn: "Fast Food", labelAr: "وجبات سريعة" },
  { id: "dessert", labelEn: "Dessert Shop", labelAr: "حلويات" },
  { id: "food_court", labelEn: "Food Court", labelAr: "فود كورت" },
  { id: "other", labelEn: "Other", labelAr: "أخرى" },
];

const STARTER_CATEGORIES = {
  restaurant: ["المقبلات", "الأطباق الرئيسية", "المشروبات", "الحلويات"],
  cafe: ["القهوة", "الشاي", "المشروبات الباردة", "الحلويات"],
  bakery: ["المخبوزات", "الكيك", "المشروبات", "وجبات خفيفة"],
  fast_food: ["البرجر", "الساندويتش", "الأطباق الجانبية", "المشروبات"],
  dessert: ["الآيس كريم", "الكيك", "الحلويات", "المشروبات"],
  food_court: ["الأطباق الرئيسية", "العروض", "المشروبات", "الحلويات"],
  other: ["الأصناف الرئيسية", "المشروبات", "الحلويات"],
};

const STARTER_ITEMS = {
  cafe: [
    { name: "إسبريسو", price: 2500, category: "القهوة" },
    { name: "كابتشينو", price: 3500, category: "القهوة" },
    { name: "شاي أحمر", price: 2000, category: "الشاي" },
    { name: "عصير برتقال", price: 4000, category: "المشروبات الباردة" },
    { name: "تشيز كيك", price: 4500, category: "الحلويات" },
  ],
  restaurant: [
    { name: "سلطة خضراء", price: 5000, category: "المقبلات" },
    { name: "شوربة يومية", price: 4000, category: "المقبلات" },
    { name: "ستيك مشوي", price: 18000, category: "الأطباق الرئيسية" },
    { name: "عصير ليمون", price: 3000, category: "المشروبات" },
  ],
  fast_food: [
    { name: "برجر كلاسيك", price: 8000, category: "البرجر" },
    { name: "بطاطا مقلية", price: 3500, category: "الأطباق الجانبية" },
    { name: "كولا", price: 2000, category: "المشروبات" },
  ],
};

const TEMPLATE_BY_BUSINESS = {
  cafe: "fresh-bistro",
  restaurant: "fresh-bistro",
  bakery: "product-orbit",
  fast_food: "fast-food-modern",
  dessert: "product-orbit",
  food_court: "marketplace-modern",
  other: "fast-food-modern",
};

export const WIZARD_DRAFT_KEY_PREFIX = "ayan_menu_wizard_draft_v1";

export function emptyWizardDraft() {
  return {
    active: false,
    awaiting_name: false,
    step: "idle",
    name: "",
    business_type: "",
    template: "",
    primary_color: "",
    logo_url: "",
    cover_url: "",
    create_starter_categories: null,
    categories: [],
    create_starter_items: null,
    starter_items: [],
    updated_at: null,
  };
}

/** User clearly asked to create a new menu — not generic chat. */
export function isExplicitMenuWizardStart(text) {
  const raw = String(text || "").trim();
  if (!raw) return false;
  const patterns = [
    /(?:أريد|اريد|بدي|أبغى|ابغى|سوي|اسوي|أنشئ|انشئ|اعمل|أعمل)\s+(?:منيو|قائمة|menu)\s*(?:جديد|جديدة|طعام)?/i,
    /(?:منيو|قائمة)\s*(?:جديد|جديدة)/i,
    /(?:create|start|make|set up)\s+(?:a\s+)?new\s+menu/i,
    /^new\s+menu\b/i,
    /ساعدني\s+(?:أختار|اختار)\s+قالب/i,
    /help\s+me\s+(?:pick|choose)\s+(?:a\s+)?template/i,
  ];
  return patterns.some((re) => re.test(raw));
}

export function isExplicitMenuWizardResume(text) {
  const raw = String(text || "").trim();
  return /(?:أكمل|اكمل|استئناف)\s+(?:إنشاء|انشاء)?\s*(?:قائمتي|القائمة|المنيو)/i.test(raw)
    || /resume\s+(?:my\s+)?menu\s*(?:setup|creation)?/i.test(raw);
}

/** True when the message could plausibly be a menu name answer (not general chat). */
export function looksLikeMenuNameAnswer(text) {
  const value = String(text || "").trim();
  if (!value || value.length < 2 || value.length > 60) return false;
  if (/[؟?]$/.test(value)) return false;
  if (/^(ما|كيف|لماذا|لم|هل|من|أين|متى|who|what|how|why|when|where)\b/i.test(value)) return false;
  if (/^(عمري|عمرى|my age|i am \d+|i'm \d+|أنا عمري|عندي \d+)/i.test(value)) return false;
  if (/^\d+$/.test(value)) return false;
  return true;
}

export function startMenuWizard(draft = null) {
  return mergeWizardDraft(draft || emptyWizardDraft(), {
    active: true,
    awaiting_name: true,
    step: "name",
    name: "",
    business_type: "",
    template: "",
  });
}

export function getStarterCategories(businessType) {
  return [...(STARTER_CATEGORIES[businessType] || STARTER_CATEGORIES.other)];
}

export function getStarterItems(businessType, categories = []) {
  const preset = STARTER_ITEMS[businessType];
  if (preset?.length) return preset.map((item) => ({ ...item }));
  const cat = categories[0] || "الأصناف الرئيسية";
  return [
    { name: "صنف تجريبي 1", price: 5000, category: cat },
    { name: "صنف تجريبي 2", price: 7500, category: cat },
  ];
}

export function recommendTemplateId(businessType) {
  return TEMPLATE_BY_BUSINESS[businessType] || TEMPLATE_BY_BUSINESS.other;
}

export function mergeWizardDraft(draft, patch = {}) {
  const safePatch = patch && typeof patch === "object" ? patch : {};
  const base = { ...emptyWizardDraft(), ...(draft || {}) };
  const next = { ...base, ...safePatch, updated_at: new Date().toISOString() };
  if (safePatch.business_type && !next.template) {
    next.template = recommendTemplateId(safePatch.business_type);
  }
  if (safePatch.create_starter_categories === true && !next.categories?.length && next.business_type) {
    next.categories = getStarterCategories(next.business_type);
  }
  if (safePatch.create_starter_items === true && !next.starter_items?.length) {
    next.starter_items = getStarterItems(next.business_type, next.categories);
  }
  return next;
}

export function applyWizardEvent(draft, event) {
  if (!event?.type) return draft || emptyWizardDraft();
  const current = { ...emptyWizardDraft(), ...(draft || {}) };

  switch (event.type) {
    case "select_business_type":
      return mergeWizardDraft(current, {
        active: true,
        awaiting_name: false,
        business_type: event.value,
        step: "template",
        template: recommendTemplateId(event.value),
      });
    case "select_template":
      return mergeWizardDraft(current, { template: event.templateId, step: "branding" });
    case "set_branding":
      return mergeWizardDraft(current, {
        primary_color: event.primary_color || current.primary_color,
        logo_url: event.logo_url ?? current.logo_url,
        cover_url: event.cover_url ?? current.cover_url,
        step: "categories",
      });
    case "skip_branding":
      return mergeWizardDraft(current, { step: "categories" });
    case "yes_no":
      if (event.field === "create_starter_categories") {
        return mergeWizardDraft(current, {
          create_starter_categories: Boolean(event.value),
          step: "items",
          ...(event.value
            ? { categories: getStarterCategories(current.business_type) }
            : { categories: [] }),
        });
      }
      if (event.field === "create_starter_items") {
        return mergeWizardDraft(current, {
          create_starter_items: Boolean(event.value),
          step: "review",
          ...(event.value
            ? { starter_items: getStarterItems(current.business_type, current.categories) }
            : { starter_items: [] }),
        });
      }
      return current;
    case "wizard_back": {
      const order = ["name", "business_type", "template", "branding", "categories", "items", "review"];
      const idx = Math.max(0, order.indexOf(current.step) - 1);
      return mergeWizardDraft(current, { step: order[idx] });
    }
    case "wizard_skip":
      if (current.step === "branding") return mergeWizardDraft(current, { step: "categories" });
      if (current.step === "categories") {
        return mergeWizardDraft(current, {
          create_starter_categories: false,
          categories: [],
          step: "items",
        });
      }
      if (current.step === "items") {
        return mergeWizardDraft(current, {
          create_starter_items: false,
          starter_items: [],
          step: "review",
        });
      }
      return current;
    case "wizard_cancel":
      return emptyWizardDraft();
    default:
      return current;
  }
}

export function isWizardDraftActive(draft) {
  return Boolean(draft?.active);
}

/** Strip inactive/stale wizard state before sending to the model. */
export function sanitizeWizardDraftForApi(draft) {
  if (!isWizardDraftActive(draft)) return emptyWizardDraft();
  return mergeWizardDraft(emptyWizardDraft(), draft);
}

export function validateWizardForCreate(draft) {
  const errors = [];
  if (!String(draft?.name || "").trim()) errors.push("name");
  if (!String(draft?.business_type || "").trim()) errors.push("business_type");
  if (!String(draft?.template || "").trim()) errors.push("template");
  return { ok: errors.length === 0, errors };
}

export function buildWizardReview(draft, locale = "ar") {
  const safeDraft = draft && typeof draft === "object" ? draft : emptyWizardDraft();
  const isAr = locale !== "en";
  const business = BUSINESS_TYPES.find((b) => b.id === safeDraft.business_type);
  return {
    name: safeDraft.name,
    business_type: isAr ? business?.labelAr : business?.labelEn,
    template: safeDraft.template,
    primary_color: safeDraft.primary_color || (isAr ? "افتراضي" : "Default"),
    categories_count: safeDraft.create_starter_categories ? safeDraft.categories?.length || 0 : 0,
    items_count: safeDraft.create_starter_items ? safeDraft.starter_items?.length || 0 : 0,
  };
}
