import { MENU_TEMPLATE_CATALOG } from "../../menuTemplateCatalog";
import { getTemplateEntry, templatesAllowedForPlan } from "../../../templates/registryMeta";
import { recommendTemplateId } from "./menuWizard.shared";

function fallbackName(id) {
  return String(id || "")
    .split(/[-_]/)
    .map((p) => (p ? p[0].toUpperCase() + p.slice(1) : ""))
    .join(" ");
}

function describeNavigation(entry) {
  const nav = entry?.defaultSettings?.experienceNavigation;
  if (nav?.type === "bottom-nav") return "Bottom navigation";
  if (entry?.layoutType === "marketplace") return "Marketplace tabs";
  if (entry?.layoutType === "story") return "Story-style swipe";
  if (entry?.layoutType === "feed") return "Vertical feed scroll";
  if (entry?.layoutType === "showcase") return "Product showcase";
  return "Standard menu browsing";
}

function describeStrengths(entry) {
  const strengths = [];
  const caps = entry?.capabilities || {};
  if (caps.sections) strengths.push("Custom sections and layout editing");
  if (caps.pages) strengths.push("Multiple in-menu pages");
  if (entry?.experienceType === "app") strengths.push("App-like mobile experience");
  if (entry?.layoutType === "marketplace") strengths.push("Multi-category marketplace browsing");
  if (entry?.meta?.recommended) strengths.push("Recommended by Tawlah");
  if (!strengths.length) strengths.push("Clean mobile menu presentation");
  return strengths;
}

function describeLimitations(entry) {
  const limits = [];
  const caps = entry?.capabilities || {};
  if (!caps.sections) limits.push("Limited section customization");
  if (!caps.layoutEditing) limits.push("No advanced layout editing");
  if (entry?.plan === "pro" || entry?.plan === "growth") limits.push("Requires Growth plan");
  if (entry?.editingMode === "limited") limits.push("Simplified template editor");
  return limits;
}

function isTemplateAllowedForUser(user, templateId) {
  const plan = String(user?.plan || "starter").toLowerCase();
  const allowedIds = new Set(templatesAllowedForPlan(plan).map((entry) => entry.id));
  const entry = getTemplateEntry(templateId);
  return allowedIds.has(entry.id);
}

/**
 * @param {object} user
 * @param {string} [businessType]
 */
export function getTemplateCatalogForWizard(user, businessType = "") {
  const plan = String(user?.plan || "starter").toLowerCase();
  const allowedIds = new Set(templatesAllowedForPlan(plan).map((e) => e.id));
  const recommendedId = businessType ? recommendTemplateId(businessType) : null;

  const templates = MENU_TEMPLATE_CATALOG.filter((t) => allowedIds.has(t.id)).map((t) => {
    const entry = getTemplateEntry(t.id);
    return {
      id: t.id,
      name: t.name || fallbackName(t.id),
      nameKey: t.nameKey,
      descKey: t.descKey,
      description: t.description || entry.meta?.targeting || "",
      experienceType: entry.experienceType,
      layoutType: entry.layoutType,
      previewImage: t.previewSrc,
      previewAlt: t.previewAlt,
      recommendedFor: entry.meta?.targeting || t.description,
      recommended: Boolean(t.recommended) || t.id === recommendedId,
      plan: t.plan || entry.plan,
      allowed: isTemplateAllowedForUser(user, t.id),
      tone: entry.meta?.tone,
    };
  });

  return {
    templates,
    recommended_id: recommendedId,
    business_type: businessType || null,
  };
}

export function getTemplatePreviewDetail(templateId, user, locale = "ar") {
  const entry = getTemplateEntry(templateId);
  const catalog = MENU_TEMPLATE_CATALOG.find((t) => t.id === entry.id);
  const isAr = locale !== "en";

  return {
    id: entry.id,
    name: catalog?.name || fallbackName(entry.id),
    nameKey: entry.meta?.nameKey,
    descKey: entry.meta?.descKey,
    description: entry.meta?.targeting || catalog?.description || "",
    experienceType: entry.experienceType,
    layoutType: entry.layoutType,
    previewImage: entry.meta?.previewSrc || catalog?.previewSrc || "",
    previewAlt: entry.meta?.previewAlt,
    recommendedFor: entry.meta?.targeting,
    navigation_style: describeNavigation(entry),
    strengths: describeStrengths(entry),
    limitations: describeLimitations(entry),
    plan: entry.plan,
    allowed: isTemplateAllowedForUser(user, entry.id),
    features_title: isAr ? "المميزات" : "Key features",
    limits_title: isAr ? "القيود" : "Limitations",
  };
}
