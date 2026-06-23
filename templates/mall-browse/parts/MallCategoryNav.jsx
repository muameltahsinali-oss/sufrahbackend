"use client";

import CategoryTabs from "../../_shared/parts/CategoryTabs";

export default function MallCategoryNav({ categories, activeId, onSelect, className }) {
  if (!Array.isArray(categories) || categories.length === 0) return null;

  return (
    <CategoryTabs
      categories={categories}
      activeId={activeId}
      onSelect={onSelect}
      tone="light"
      variant="mall"
      className={
        className ||
        "sticky top-0 z-30 -mx-4 border-b border-slate-200/60 bg-slate-50/95 px-4 py-3 shadow-sm backdrop-blur-md"
      }
    />
  );
}
