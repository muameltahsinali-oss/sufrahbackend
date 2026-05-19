"use client";

import { cn } from "../../../components/ui/cn";
import ItemCard from "./ItemCard";

/**
 * Item rows for a single category respecting editor layout / layoutMode
 * (horizontal rail, app feed / list, or grid with column count).
 */
export default function CategoryItemsByLayout({
  items,
  categoryName = "",
  settings,
  runtime,
  showImages = true,
  tone = "light",
  itemVariant,
  effectiveLayout,
  cols,
  isHorizontalRails,
  isAppFeed,
}) {
  const forcedVariant = typeof itemVariant === "string" ? itemVariant : "";
  if (forcedVariant) {
    return (
      <div className="flex flex-col gap-[var(--safrah-space)]">
        {(items || []).map((it) => (
          <ItemCard
            key={String(it.id)}
            item={it}
            settings={settings}
            runtime={runtime}
            variant={forcedVariant}
            tone={tone}
            showImages={showImages}
            categoryName={categoryName}
          />
        ))}
      </div>
    );
  }

  const railRowClass = cn(
    "flex flex-row flex-nowrap gap-[var(--safrah-space)] overflow-x-auto pb-1 snap-x snap-mandatory",
    "[-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
  );
  const itemRailWrap = "snap-start shrink-0 w-[min(200px,48vw)]";

  if (isHorizontalRails) {
    return (
      <div className={railRowClass}>
        {(items || []).map((it) => (
          <div key={String(it.id)} className={itemRailWrap}>
            <ItemCard
              item={it}
              settings={settings}
              runtime={runtime}
              variant="card"
              tone={tone}
              showImages={showImages}
              categoryName={categoryName}
            />
          </div>
        ))}
      </div>
    );
  }

  if (isAppFeed || effectiveLayout === "list") {
    return (
      <div className="flex flex-col gap-[var(--safrah-space)]">
        {(items || []).map((it) => (
          <ItemCard
            key={String(it.id)}
            item={it}
            settings={settings}
            runtime={runtime}
            variant="list"
            tone={tone}
            showImages={showImages}
            categoryName={categoryName}
          />
        ))}
      </div>
    );
  }

  const gridCols =
    cols === 4
      ? "grid gap-[var(--safrah-space)] sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4"
      : cols === 3
        ? "grid gap-[var(--safrah-space)] sm:grid-cols-2 md:grid-cols-3"
        : "grid gap-[var(--safrah-space)] sm:grid-cols-2";

  return (
    <div className={gridCols}>
      {(items || []).map((it) => (
        <ItemCard
          key={String(it.id)}
          item={it}
          settings={settings}
          runtime={runtime}
          variant="card"
          tone={tone}
          showImages={showImages}
          categoryName={categoryName}
        />
      ))}
    </div>
  );
}
