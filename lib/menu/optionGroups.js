import { PRICING_MODES, slugifyOptionValue } from "./optionPricing.js";

const VALID_PREFERENCE_INPUT_TYPES = new Set(["single", "multi", "text"]);
const VALID_PRICING_MODES = new Set([PRICING_MODES.VARIANT, PRICING_MODES.ADDON]);

function readPricingMode(group, kind) {
  if (kind !== "option") return null;
  const raw = group?.pricing_mode;
  return VALID_PRICING_MODES.has(raw) ? raw : PRICING_MODES.ADDON;
}

function readPreferenceInputType(group, kind) {
  if (kind !== "preference") return null;
  const raw = group?.preference_input_type;
  return VALID_PREFERENCE_INPUT_TYPES.has(raw) ? raw : "single";
}

/**
 * Normalize option groups before sending to the menu API.
 * Strips invalid preference fields from option-type groups.
 */
export function normalizeOptionGroupsForApi(groups) {
  if (!Array.isArray(groups)) return [];
  return groups.map((group, groupIndex) => {
    const kind = group?.kind === "preference" ? "preference" : "option";
    const preferenceInputType = readPreferenceInputType(group, kind);
    const options = Array.isArray(group?.options) ? group.options : [];
    const groupTranslations =
      group?.translations && typeof group.translations === "object" ? group.translations : null;
    const normalizedGroup = {
      ...(group?.id ? { id: Number(group.id) } : {}),
      name: String(group?.name ?? "").trim(),
      ...(groupTranslations ? { translations: groupTranslations } : {}),
      kind,
      required: Boolean(group?.required),
      min_select: Math.max(0, Number(group?.min_select ?? (group?.required ? 1 : 0))),
      max_select: Math.max(1, Number(group?.max_select ?? 1)),
      sort_order: Number(group?.sort_order ?? groupIndex),
      options:
        kind === "preference" && preferenceInputType === "text"
          ? []
          : options.map((option, optionIndex) => {
              const optionTranslations =
                option?.translations && typeof option.translations === "object" ? option.translations : null;
              return {
              ...(option?.id ? { id: Number(option.id) } : {}),
              name: String(option?.name ?? "").trim(),
              ...(optionTranslations ? { translations: optionTranslations } : {}),
              value:
                String(option?.value ?? "").trim() ||
                slugifyOptionValue(option?.name, `option_${optionIndex + 1}`),
              price_delta: kind === "preference" ? 0 : Math.max(0, Number(option?.price_delta ?? 0)),
              available: option?.available !== false,
              sort_order: Number(option?.sort_order ?? optionIndex),
            };
            }),
    };
    if (kind === "option") {
      normalizedGroup.pricing_mode = readPricingMode(group, kind);
    }
    if (kind === "preference") {
      normalizedGroup.preference_key =
        String(group?.preference_key ?? "").trim() ||
        slugifyOptionValue(group?.name, `pref_${groupIndex + 1}`);
      normalizedGroup.preference_input_type = preferenceInputType;
      if (preferenceInputType === "text") {
        normalizedGroup.preference_max_length = Math.max(1, Number(group?.preference_max_length ?? 250));
      }
    }
    return normalizedGroup;
  });
}

export function validateOptionGroupsInput(groups) {
  for (const group of groups) {
    if (!group.name) return "Each group needs a name.";
    if (group.max_select < group.min_select) return `Max select must be >= min select for ${group.name}.`;
    if (group.kind === "option" && (!Array.isArray(group.options) || group.options.length === 0)) {
      return `Option group ${group.name} needs at least one option.`;
    }
    if (group.kind === "preference") {
      if ((group.preference_input_type ?? "single") === "text") continue;
      if (!Array.isArray(group.options) || group.options.length === 0) {
        return `Preference group ${group.name} needs at least one choice.`;
      }
    }
    if ((group.options ?? []).some((option) => !option.name)) {
      return `Each option in ${group.name} needs a name.`;
    }
  }
  return "";
}
