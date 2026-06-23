const DEFAULT_MALL_THEME = "#00A082";

export function getMallThemeColor(mallOrMenu) {
  const settings = mallOrMenu?.settings || mallOrMenu?.mall?.settings || {};
  return settings.theme_color || settings.themeColor || DEFAULT_MALL_THEME;
}
