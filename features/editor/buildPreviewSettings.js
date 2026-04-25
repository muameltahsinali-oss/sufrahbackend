/**
 * Payload sent to the API on save and passed to MenuRenderer as live preview.
 * Keeps keys aligned with `normalizeMenuSettings` / public menu contract.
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
  return {
    schemaVersion: 1,
    currency: d.currency,
    primaryColor: d.primaryColor,
    secondaryColor: d.secondaryColor,
    colorScheme: "light",
    motion: d.motion,
    templateTransition: d.templateTransition,
    sectionHighlight: d.sectionHighlight,
    animationSpeed: d.animationSpeed,
    fontFamily: d.fontFamily,
    radius: d.radius,
    layout: d.layout,
    showImages: Boolean(d.showImages),
    spacing: d.spacing,
    sections: normalizedSections,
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
    coffeePremiumHeroTitle: d.coffeePremiumHeroTitle,
    coffeePremiumHeroSubtitle: d.coffeePremiumHeroSubtitle,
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
