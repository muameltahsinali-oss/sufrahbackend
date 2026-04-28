"use client";

import { cn } from "../../../components/ui/cn";
import EditableText from "../../../components/menu/builder/EditableText";
import ItemCard from "./ItemCard";

/**
 * Featured items section. Resolves either explicit itemIds or falls back
 * to the first N flat items.
 */
export default function FeaturedGrid({
  props,
  sectionId,
  flatItems,
  settings,
  runtime,
  builder,
  builderEnabled,
  tone = "light",
  variant = "card",
  cols = 2,
  showImages = true,
  defaultTitle = "الأصناف المميزة",
}) {
  const sk = sectionId || "featuredItems";
  const title = String(props?.title || defaultTitle);
  const maxItems = Math.max(1, Math.min(24, Number(props?.maxItems || 6)));
  const wanted = Array.isArray(props?.itemIds) ? props.itemIds.map(String) : [];
  const byId = new Map((flatItems || []).map((it) => [String(it.id), it]));
  const picked = wanted.length
    ? wanted.map((id) => byId.get(id)).filter(Boolean)
    : (flatItems || []).slice(0, maxItems);
  const final = picked.slice(0, maxItems);

  if (!final.length) return null;

  const isDark = tone === "dark" || tone === "neon";
  const titleClass = isDark ? "text-white" : "text-zinc-900";
  const mutedClass = isDark ? "text-white/60" : "text-zinc-500";

  const gridClass =
    cols === 3
      ? "grid gap-3 md:grid-cols-3"
      : cols === 4
        ? "grid gap-3 sm:grid-cols-2 md:grid-cols-4"
        : "grid gap-3 md:grid-cols-2";

  return (
    <div className="mt-8">
      <div className="mb-3 flex items-end justify-between gap-3">
        <EditableText
          enabled={builderEnabled}
          value={title}
          className={cn("text-base font-semibold", titleClass)}
          onCommit={(v) => builder?.updateSectionProps?.(sk, { title: String(v || "") })}
        />
        <div className={cn("text-xs", mutedClass)}>{final.length} صنف</div>
      </div>

      <div className={gridClass}>
        {final.map((it) => (
          <ItemCard
            key={String(it.id)}
            item={it}
            settings={settings}
            runtime={runtime}
            variant={variant}
            tone={tone}
            showImages={showImages}
            categoryName={it.categoryName}
          />
        ))}
      </div>
    </div>
  );
}
