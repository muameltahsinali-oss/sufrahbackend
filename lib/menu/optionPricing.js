export const PRICING_MODES = {
  VARIANT: "variant",
  ADDON: "addon",
};

export function getGroupPricingMode(group) {
  const mode = group?.pricing_mode;
  if (mode === PRICING_MODES.VARIANT || mode === PRICING_MODES.ADDON) return mode;
  return PRICING_MODES.ADDON;
}

export function slugifyOptionValue(name, fallback = "option") {
  const slug = String(name ?? "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "_")
    .replace(/[^\w\u0600-\u06FF]+/g, "");
  return slug || fallback;
}

/**
 * Unit price: variant selections replace the base price; add-ons stack on top.
 */
export function computeUnitPrice({ basePrice, optionGroups, selectedOptions }) {
  const base = Number(basePrice) || 0;
  const groups = Array.isArray(optionGroups) ? optionGroups : [];
  const selected = Array.isArray(selectedOptions) ? selectedOptions : [];

  let variantPrice = null;
  let addonTotal = 0;

  for (const group of groups) {
    if ((group.kind ?? "option") !== "option") continue;
    const groupId = Number(group.id);
    const picks = selected.filter((opt) => Number(opt.group_id ?? opt.groupId) === groupId);
    const mode = getGroupPricingMode(group);

    if (mode === PRICING_MODES.VARIANT) {
      if (picks.length > 0) {
        variantPrice = Number(picks[0].price_delta ?? 0);
      }
    } else {
      addonTotal += picks.reduce((sum, opt) => sum + Number(opt.price_delta ?? 0), 0);
    }
  }

  const unit = variantPrice !== null ? variantPrice : base;
  return unit + addonTotal;
}

export function shouldShowOptionPrice({ option, group }) {
  const price = Number(option?.price_delta ?? 0);
  if (getGroupPricingMode(group) === PRICING_MODES.VARIANT) return true;
  return price > 0;
}

export function formatOptionPriceDisplay({ option, group, formatFn }) {
  const price = Number(option?.price_delta ?? 0);
  const mode = getGroupPricingMode(group);

  if (mode === PRICING_MODES.VARIANT) {
    return formatFn ? formatFn(price) : String(price);
  }
  if (price <= 0) return null;
  return formatFn ? `+${formatFn(price)}` : `+${price}`;
}
