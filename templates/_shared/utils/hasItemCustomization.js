/**
 * Whether a menu item exposes any option/preference group that requires
 * the customize sheet (vs. being instantly addable to cart).
 */
export function hasItemCustomization(item) {
  const groups = Array.isArray(item?.option_groups) ? item.option_groups : [];
  return groups.some((group) => {
    const kind = String(group?.kind || "option");
    if (kind === "option") return (group?.options ?? []).length > 0;
    if (kind === "preference") {
      const inputType = String(group?.preference_input_type || "single");
      if (inputType === "text") return true;
      return (group?.options ?? []).length > 0;
    }
    return false;
  });
}

export function normalizePhone(s) {
  return String(s ?? "").trim();
}

export function normalizeWaNumber(s) {
  return normalizePhone(s).replace(/[^\d]/g, "");
}
