"use client";

import { cn } from "../../../components/ui/cn";
import ItemCard from "./ItemCard";

/**
 * Renders the categories pipe (header + items grid/list per category).
 * Accepts a `sectionRefs` Map ref so a parent can wire scroll spy.
 *
 * @param {object} props
 * @param {boolean} [props.railMode] layoutMode horizontalrails — horizontal snap scroll per category
 * @param {boolean} [props.nestedMode] categoryMode nested — indented rail under headings
 */
export default function CategoryList({
  categories,
  settings,
  runtime,
  sectionRefs,
  tone = "light",
  variant = "card",
  layout = "grid",
  showImages = true,
  cols = 2,
  railMode = false,
  nestedMode = false,
}) {
  const isDark = tone === "dark" || tone === "neon";
  const headingText = isDark ? "text-white" : "text-zinc-900";
  const mutedText = isDark ? "text-white/60" : "text-zinc-500";

  const gridCols =
    cols === 3
      ? "grid gap-[var(--safrah-space)] sm:grid-cols-2 md:grid-cols-3"
      : cols === 4
        ? "grid gap-[var(--safrah-space)] sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4"
        : "grid gap-[var(--safrah-space)] md:grid-cols-2";

  const railRowClass = cn(
    "flex flex-row flex-nowrap gap-[var(--safrah-space)] overflow-x-auto pb-1 snap-x snap-mandatory",
    "[-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
  );

  const itemRailWrap = "snap-start shrink-0 w-[min(260px,82vw)]";

  const listColClass = "grid grid-cols-1 gap-[var(--safrah-space)]";

  const cardVariantForRail = layout === "list" ? "list" : variant;

  return (
    <div className="mt-6 flex flex-col" style={{ gap: "calc(var(--safrah-space) * 2)" }}>
      {categories.map((cat) => (
        <section
          key={cat.id}
          ref={(el) => {
            if (!el || !sectionRefs?.current) return;
            sectionRefs.current.set(String(cat.id), el);
          }}
          className={cn(
            "scroll-mt-24 space-y-[var(--safrah-space)]",
            nestedMode ? (isDark ? "border-s-2 border-white/20 ps-4 ms-1" : "border-s-2 border-zinc-200 ps-4 ms-1") : null,
          )}
        >
          <div className="flex items-center justify-between gap-3">
            <h2 className={cn("text-base font-semibold", headingText)}>
              <span
                className="me-2 inline-block h-2 w-2 rounded-full align-middle"
                style={{ background: "var(--safrah-primary)" }}
              />
              {cat.name}
            </h2>
            <div className={cn("text-xs", mutedText)}>{(cat.items ?? []).length} صنف</div>
          </div>

          <div
            className={
              railMode
                ? railRowClass
                : layout === "list"
                  ? listColClass
                  : gridCols
            }
          >
            {(cat.items ?? []).map((it) =>
              railMode ? (
                <div key={String(it.id)} className={itemRailWrap}>
                  <ItemCard
                    item={it}
                    settings={settings}
                    runtime={runtime}
                    variant={cardVariantForRail}
                    tone={tone}
                    showImages={showImages}
                    categoryName={cat.name}
                  />
                </div>
              ) : (
                <ItemCard
                  key={String(it.id)}
                  item={it}
                  settings={settings}
                  runtime={runtime}
                  variant={layout === "list" ? "list" : variant}
                  tone={tone}
                  showImages={showImages}
                  categoryName={cat.name}
                />
              ),
            )}
          </div>
        </section>
      ))}
    </div>
  );
}
