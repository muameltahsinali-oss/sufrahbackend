"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { cn } from "../../ui/cn";
import { mallPillActive, mallPillBase, mallPillInactive } from "./mallClasses";
import { useI18n } from "../../../lib/i18n/useI18n";

/**
 * Sticky horizontal category switcher for mall browse + category pages.
 */
export default function MallCategoryNav({
  mallSlug,
  categories = [],
  activeCategorySlug = null,
  categoryCounts = {},
  className = "",
}) {
  const { t } = useI18n();
  const scrollerRef = useRef(null);
  const activeRef = useRef(null);

  useEffect(() => {
    const scroller = scrollerRef.current;
    const active = activeRef.current;
    if (!scroller || !active) return;
    const targetLeft = active.offsetLeft - scroller.clientWidth / 2 + active.clientWidth / 2;
    scroller.scrollTo({ left: Math.max(0, targetLeft), behavior: "smooth" });
  }, [activeCategorySlug]);

  if (!mallSlug || categories.length === 0) return null;

  const isAll = !activeCategorySlug;

  return (
    <div className={cn("border-b border-slate-200/80 bg-white/95 backdrop-blur-md", className)}>
      <div
        ref={scrollerRef}
        className="mall-hide-scrollbar flex gap-2 overflow-x-auto px-4 py-3 snap-x snap-mandatory"
      >
        <Link
          href={`/mall/${mallSlug}`}
          className={cn(mallPillBase, isAll ? mallPillActive : mallPillInactive, "snap-start")}
        >
          {t("mall.public.allCategories")}
        </Link>
        {categories.map((cat) => {
          const slug = String(cat?.slug || cat?.id || "");
          const isActive =
            activeCategorySlug &&
            (String(activeCategorySlug).toLowerCase() === slug.toLowerCase() ||
              String(activeCategorySlug) === String(cat?.id || ""));
          const count = categoryCounts[cat.id] ?? categoryCounts[String(cat.id)];
          const label = `${cat.icon ? `${cat.icon} ` : ""}${cat.name || ""}`;
          const countSuffix = typeof count === "number" && count > 0 ? ` (${count})` : "";

          return (
            <Link
              key={cat.id || slug}
              ref={isActive ? activeRef : undefined}
              href={`/mall/${mallSlug}/category/${encodeURIComponent(slug)}`}
              className={cn(
                mallPillBase,
                "snap-start whitespace-nowrap",
                isActive ? mallPillActive : mallPillInactive,
              )}
              aria-current={isActive ? "page" : undefined}
            >
              {label}
              {countSuffix}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
