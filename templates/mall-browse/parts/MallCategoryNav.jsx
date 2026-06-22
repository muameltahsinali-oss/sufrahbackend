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
      variant="editorialPills"
      className={className || "sticky top-0 z-30 -mx-4 bg-zinc-50/95 px-4 py-3 backdrop-blur-md"}
    />
  );
}
