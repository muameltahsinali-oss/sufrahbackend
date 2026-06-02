/**
 * Payload sent to the API on save and passed to MenuRenderer as live preview.
 * Keeps keys aligned with `normalizeMenuSettings` / public menu contract.
 *
 * Template-specific values live under the opaque `extras` bag, which is
 * passed through verbatim. This means we don't need a hardcoded list of
 * per-template keys — adding a new template adds nothing here.
 */
export function buildPreviewSettings(draft) {
  const d = draft && typeof draft === "object" ? draft : {};

  const normalizedSections = Array.isArray(d.sections)
    ? d.sections.map((section) => {
        if (!section || typeof section !== "object") return section;
        if (String(section.type || "").toLowerCase() !== "featureditems") return section;
        const props = section.props && typeof section.props === "object" ? section.props : {};
        const maxItems = Math.max(1, Math.min(24, Number(props.maxItems || 6)));
        return { ...section, props: { ...props, maxItems } };
      })
    : undefined;

  const extras = d.extras && typeof d.extras === "object" ? { ...d.extras } : {};

  return {
    schemaVersion: 1,
    currency: d.currency,
    primaryColor: d.primaryColor,
    secondaryColor: d.secondaryColor,
    accentColor: d.accentColor,
    colorScheme: "light",
    motion: d.motion,
    templateTransition: d.templateTransition,
    sectionHighlight: d.sectionHighlight,
    animationSpeed: d.animationSpeed,
    fontFamily: d.fontFamily,
    radius: d.radius,
    layout: d.layout,
    layoutMode: d.layoutMode,
    categoryMode: d.categoryMode,
    bottomNav:
      d.bottomNav && typeof d.bottomNav === "object"
        ? {
            enabled: Boolean(d.bottomNav.enabled),
            style: String(d.bottomNav.style || "floating"),
            items: Array.isArray(d.bottomNav.items)
              ? d.bottomNav.items
                  .map((it, idx) => {
                    const obj = it && typeof it === "object" ? it : {};
                    return {
                      id: String(obj.id || `item-${idx + 1}`),
                      label: String(obj.label || ""),
                      target: String(obj.target || ""),
                      enabled: Boolean(obj.enabled ?? true),
                    };
                  })
                  .slice(0, 6)
              : [],
          }
        : undefined,
    showImages: Boolean(d.showImages),
    spacing: d.spacing,
    sections: normalizedSections,
    cover: d.cover,
    logo: d.logo,
    extras,
  };
}

export function buildSaveSignature(template, draftSettings) {
  return JSON.stringify({
    template: String(template || "fast-food-modern"),
    settings: buildPreviewSettings(draftSettings),
  });
}
