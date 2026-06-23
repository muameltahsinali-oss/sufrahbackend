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
  variant = "default",
  className,
}) {
  if (!Array.isArray(categories) || categories.length === 0) return null;

  const isDark = tone === "dark" || tone === "neon";
  const isEditorialUnderline = variant === "editorial";
  const isEditorialPills = variant === "editorialPills";
  const isMall = variant === "mall";
  const wrapBg = isDark
    ? "bg-zinc-950/80 border border-white/10"
    : "bg-white/85 border border-zinc-200/70";
  const wrapClass = cn(
    isEditorialUnderline
      ? "border-b px-0 py-1 backdrop-blur"
      : isEditorialPills
        ? "px-0 py-0"
      : "rounded-[var(--safrah-radius)] px-2 py-2 shadow-soft backdrop-blur",
    isEditorialUnderline ? (isDark ? "border-white/15" : "border-zinc-200/80") : isEditorialPills ? "" : wrapBg,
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
                  "shrink-0 snap-start text-sm font-medium transition",
                  isEditorialUnderline
                    ? cn(
                        "rounded-none border-b-2 px-1 py-1.5 font-serif tracking-tight",
                        active
                          ? isDark
                            ? "border-white text-white"
                            : "border-zinc-900 text-zinc-900"
                          : isDark
                            ? "border-transparent text-white/70 hover:text-white"
                            : "border-transparent text-zinc-600 hover:text-zinc-900",
                      )
                    : isEditorialPills
                      ? cn(
                          "rounded-[var(--safrah-radius)] px-3 py-1.5",
                          active
                            ? isDark
                              ? "bg-zinc-100 text-zinc-950"
                              : "bg-zinc-900 text-white"
                            : isDark
                              ? "bg-zinc-900 text-zinc-300 hover:bg-zinc-800 hover:text-zinc-100"
                              : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200 hover:text-zinc-900",
                        )
                    : isMall
                      ? cn(
                          "rounded-full px-3.5 py-1.5 text-[11px] font-bold transition",
                          active
                            ? "bg-brand text-white shadow-sm ring-1 ring-brand/20"
                            : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50",
                        )
                    : cn(
                        "rounded-full px-3 py-1.5",
                        active
                          ? "text-white shadow-sm"
                          : isDark
                            ? "text-white/80 hover:bg-white/10"
                            : "text-zinc-700 hover:bg-zinc-100",
                      ),
                )}
                style={!isEditorialUnderline && !isEditorialPills && !isMall && active ? { background: "var(--safrah-primary)" } : undefined}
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
