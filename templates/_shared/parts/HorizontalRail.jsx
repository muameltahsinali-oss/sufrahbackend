"use client";

import EditableText from "../../../components/menu/builder/EditableText";
import ItemCard from "./ItemCard";

export default function HorizontalRail({
  props,
  sectionId,
  flatItems,
  settings,
  runtime,
  builder,
  builderEnabled,
  tone = "light",
}) {
  const sk = sectionId || "horizontalRail";
  const title = String(props?.title || "Trending");
  const wanted = Array.isArray(props?.itemIds) ? props.itemIds.map(String) : [];
  const maxItems = Math.max(1, Math.min(20, Number(props?.maxItems || 8)));
  const showImages = Boolean(props?.showImages ?? settings?.showImages ?? true);
  const byId = new Map((flatItems || []).map((it) => [String(it.id), it]));
  const picked = wanted.length
    ? wanted.map((id) => byId.get(id)).filter(Boolean)
    : (flatItems || []).slice(0, maxItems);
  const final = picked.slice(0, maxItems);
  if (final.length === 0) return null;

  return (
    <section className="mt-6">
      <div className="mb-3 flex items-end justify-between gap-2">
        <EditableText
          enabled={builderEnabled}
          value={title}
          className="text-base font-semibold text-zinc-900"
          onCommit={(v) => builder?.updateSectionProps?.(sk, { title: String(v || "") })}
        />
        <div className="text-xs text-zinc-500">{final.length} items</div>
      </div>
      <div className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-1">
        {final.map((it) => (
          <div key={String(it.id)} className="w-[78%] min-w-[220px] max-w-[280px] snap-start">
            <ItemCard
              item={it}
              settings={settings}
              runtime={runtime}
              variant="card"
              tone={tone}
              showImages={showImages}
              categoryName={it.categoryName}
            />
          </div>
        ))}
      </div>
    </section>
  );
}
