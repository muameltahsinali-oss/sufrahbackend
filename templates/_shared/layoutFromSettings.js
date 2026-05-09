/**
 * Derive list/grid columns and layout flags from normalized menu settings.
 * Keeps editor "Layout mode" in sync across templates (mirrors universal / fast-food).
 *
 * @param {import('./propsContract').NormalizedSettings|object} settings
 * @param {{ density?: 'default' | 'fastfood' }} [options] fastfood uses 3 cols / 4 compact (dense menus)
 */
export function layoutFromSettings(settings, options = {}) {
  const density = options.density === "fastfood" ? "fastfood" : "default";
  const layout = String(settings?.layout || "grid").toLowerCase();
  const layoutMode = String(settings?.layoutMode || "grid").toLowerCase();

  const isHorizontalRails = layoutMode === "horizontalrails";
  const isAppFeed = layoutMode === "appfeed";
  const isCardsCompact = layoutMode === "cardscompact";

  const effectiveLayout = isAppFeed ? "list" : layout;

  let cols = 2;
  if (density === "fastfood") {
    cols = isCardsCompact ? 4 : 3;
  } else {
    cols = isCardsCompact ? 3 : 2;
  }

  return {
    layoutMode,
    effectiveLayout,
    cols,
    isHorizontalRails,
    isAppFeed,
    isCardsCompact,
  };
}
