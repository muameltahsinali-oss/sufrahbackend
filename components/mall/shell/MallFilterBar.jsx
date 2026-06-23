"use client";

import Link from "next/link";
import { mallPillActive, mallPillBase, mallPillInactive } from "./mallClasses";

export default function MallFilterBar({
  categories = [],
  mallSlug,
  selectedCategory,
  onSelectCategory,
  openNowOnly,
  onToggleOpenNow,
  allLabel,
  openNowLabel,
  linkCategories = true,
}) {
  return (
    <div className="mall-hide-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 snap-x snap-mandatory">
      <button
        type="button"
        onClick={() => onSelectCategory("all")}
        className={`${mallPillBase} ${selectedCategory === "all" ? mallPillActive : mallPillInactive}`}
      >
        {allLabel}
      </button>
      <button
        type="button"
        onClick={onToggleOpenNow}
        className={`${mallPillBase} ${openNowOnly ? "bg-emerald-600 text-white shadow-sm" : mallPillInactive}`}
      >
        {openNowLabel}
      </button>
      {categories.map((cat) => {
        const label = `${cat.icon ? `${cat.icon} ` : ""}${cat.name}`;
        if (linkCategories && cat.slug && mallSlug) {
          return (
            <Link
              key={cat.id}
              href={`/mall/${mallSlug}/category/${cat.slug}`}
              className={`${mallPillBase} ${mallPillInactive}`}
            >
              {label}
            </Link>
          );
        }
        return (
          <button
            key={cat.id}
            type="button"
            onClick={() => onSelectCategory(cat.id)}
            className={`${mallPillBase} ${selectedCategory === cat.id ? mallPillActive : mallPillInactive}`}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}
