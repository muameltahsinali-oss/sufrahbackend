"use client";

import { cn } from "../../../components/ui/cn";
import ItemCard from "./ItemCard";

/**
 * Renders the categories pipe (header + items grid/list per category).
 * Accepts a `sectionRefs` Map ref so a parent can wire scroll spy.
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
}) {
  const isDark = tone === "dark" || tone === "neon";
  const headingText = isDark ? "text-white" : "text-zinc-900";
  const mutedText = isDark ? "text-white/60" : "text-zinc-500";

  const gridCols =
    cols === 3
      ? "grid gap-3 sm:grid-cols-2 md:grid-cols-3"
      : cols === 4
        ? "grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4"
        : "grid gap-3 md:grid-cols-2";

  return (
    <div className="mt-6 space-y-8">
      {categories.map((cat) => (
        <section
          key={cat.id}
          ref={(el) => {
            if (!el || !sectionRefs?.current) return;
            sectionRefs.current.set(String(cat.id), el);
          }}
          className="scroll-mt-24 space-y-3"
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

          <div className={layout === "list" ? "grid gap-2" : gridCols}>
            {(cat.items ?? []).map((it) => (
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
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
