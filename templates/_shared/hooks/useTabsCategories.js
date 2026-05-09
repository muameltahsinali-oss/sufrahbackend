"use client";

import { useMemo } from "react";

/**
 * Category navigation derived from editor `categoryMode`.
 *
 * @param {Array} categories
 * @param {string} [categoryMode]
 * @param {string} [allLabel] Tab label for "all" pseudo-category (i18n)
 */
export function useTabsCategories(categories, categoryMode, allLabel = "All") {
  return useMemo(() => {
    const mode = String(categoryMode || "tabs").toLowerCase();
    const list = categories || [];
    const tabsCategories =
      mode === "tabswithall" ? [{ id: "__all__", name: allLabel, items: [] }, ...list] : list;
    const showTabs = mode !== "allonly" && mode !== "nested";
    return { mode, tabsCategories, showTabs };
  }, [categories, categoryMode, allLabel]);
}
