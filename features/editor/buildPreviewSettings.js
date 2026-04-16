/**
 * Payload sent to the API on save and passed to MenuRenderer as live preview.
 * Keeps keys aligned with `normalizeMenuSettings` / public menu contract.
 */
export function buildPreviewSettings(draft) {
  const d = draft && typeof draft === "object" ? draft : {};
  return {
    schemaVersion: 1,
    primaryColor: d.primaryColor,
    secondaryColor: d.secondaryColor,
    colorScheme: d.colorScheme,
    motion: d.motion,
    templateTransition: d.templateTransition,
    sectionHighlight: d.sectionHighlight,
    animationSpeed: d.animationSpeed,
    fontFamily: d.fontFamily,
    radius: d.radius,
    layout: d.layout,
    showImages: Boolean(d.showImages),
    spacing: d.spacing,
    sections: Array.isArray(d.sections) ? d.sections : undefined,
    // Appearance + template-specific (must round-trip through save/preview)
    cover: d.cover,
    logo: d.logo,
    accentColor: d.accentColor,
    streetHeroTitle: d.streetHeroTitle,
    streetHeroSubtitle: d.streetHeroSubtitle,
    popularItemIds: d.popularItemIds,
    coffeeHeroTitle: d.coffeeHeroTitle,
    coffeeHeroSubtitle: d.coffeeHeroSubtitle,
    coffeeFooterQuote: d.coffeeFooterQuote,
    spaceHeroWelcome: d.spaceHeroWelcome,
    spaceHeroBrand: d.spaceHeroBrand,
    spaceHeroTitleLine1: d.spaceHeroTitleLine1,
    spaceHeroTitleLine2: d.spaceHeroTitleLine2,
    spaceHeroLead: d.spaceHeroLead,
    spaceHeroHint: d.spaceHeroHint,
    spaceHeroCtaLabel: d.spaceHeroCtaLabel,
  };
}

export function buildSaveSignature(template, draftSettings) {
  return JSON.stringify({ template: String(template || "modern"), settings: buildPreviewSettings(draftSettings) });
}
