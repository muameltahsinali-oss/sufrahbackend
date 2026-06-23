"use client";

import MallThemeStyles from "../MallThemeStyles";
import { getMallThemeColor } from "./getMallThemeColor";
import { useI18n } from "../../../lib/i18n/useI18n";
import "./mallTokens.css";

/**
 * Unified page wrapper for all mall public surfaces.
 */
export default function MallPageShell({
  mall,
  themeColor: themeColorProp,
  children,
  className = "",
  withTheme = true,
  embedded = false,
}) {
  const { dir } = useI18n();
  const themeColor = themeColorProp || getMallThemeColor(mall);

  return (
    <div
      dir={dir}
      className={`${embedded ? "relative min-h-full" : "min-h-screen"} bg-slate-50 font-sans text-slate-900 mall-theme mall-pb-nav ${className}`.trim()}
    >
      {withTheme && themeColor ? <MallThemeStyles color={themeColor} /> : null}
      {children}
    </div>
  );
}
