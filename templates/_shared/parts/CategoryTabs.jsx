"use client";

import { cn } from "../../../components/ui/cn";

/**
 * Sticky category tabs (used in most templates). Tone defines the chrome.
 *  - light: white pill with shadow
 *  - dark:  zinc-950 pill with white border
 *  - neon:  glassy with accent halo
 */
export default function CategoryTabs({
  categories,
  activeId,
  onSelect,
  tone = "light",
  className,
}) {
  if (!Array.isArray(categories) || categories.length === 0) return null;

  const isDark = tone === "dark" || tone === "neon";
  const wrapBg = isDark
    ? "bg-zinc-950/80 border border-white/10"
    : "bg-white/85 border border-zinc-200/70";
  const wrapClass = cn(
    "rounded-[var(--safrah-radius)] px-2 py-2 shadow-soft backdrop-blur",
    wrapBg,
  );

  return (
    <div className={cn("sticky top-2 z-20", className)}>
      <div className={wrapClass}>
        <div className="flex snap-x snap-mandatory gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {categories.map((c) => {
            const id = String(c.id);
            const active = id === String(activeId);
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelect?.(id)}
                className={cn(
                  "shrink-0 snap-start rounded-full px-3 py-1.5 text-sm font-medium transition",
                  active
                    ? "text-white shadow-sm"
                    : isDark
                      ? "text-white/80 hover:bg-white/10"
                      : "text-zinc-700 hover:bg-zinc-100",
                )}
                style={active ? { background: "var(--safrah-primary)" } : undefined}
              >
                {c.name}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
