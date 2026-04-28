"use client";

import { cn } from "../../../components/ui/cn";
import EditableText from "../../../components/menu/builder/EditableText";

/**
 * Testimonials section. Universal across templates. Each item: { name, quote, rating }.
 *
 * @param {Object} props
 * @param {Object} [props.props]
 * @param {string} [props.sectionId]
 * @param {Object} [props.builder]
 * @param {boolean}[props.builderEnabled]
 * @param {'light'|'dark'|'neon'} [props.tone]
 */
export default function Testimonials({
  props,
  sectionId,
  builder,
  builderEnabled,
  tone = "light",
}) {
  const sk = sectionId || "testimonials";
  const title = String(props?.title || "");
  const items = Array.isArray(props?.items) ? props.items.filter(Boolean) : [];

  if (items.length === 0 && !builderEnabled) return null;

  const isDark = tone === "dark" || tone === "neon";
  const headingClass = isDark ? "text-white" : "text-zinc-900";
  const cardClass = isDark
    ? "border border-white/10 bg-zinc-950/80 text-white"
    : "border border-zinc-200/70 bg-white text-zinc-900";
  const mutedClass = isDark ? "text-white/65" : "text-zinc-600";

  return (
    <div className="mt-8">
      {(title || builderEnabled) && (
        <EditableText
          enabled={builderEnabled}
          value={title}
          placeholder="What our guests say"
          className={cn("mb-3 text-base font-semibold", headingClass)}
          onCommit={(v) => builder?.updateSectionProps?.(sk, { title: String(v || "") })}
        />
      )}

      {items.length > 0 ? (
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {items.map((it, idx) => {
            const rating = Math.max(0, Math.min(5, Number(it?.rating || 0)));
            const name = String(it?.name || "").trim();
            const quote = String(it?.quote || "").trim();
            return (
              <figure
                key={`${sk}-${idx}-${name}`}
                className={cn(
                  "rounded-[var(--safrah-radius)] p-4 shadow-soft transition hover:-translate-y-[1px] hover:shadow-card",
                  cardClass,
                )}
              >
                {rating > 0 ? (
                  <div className="mb-2 text-amber-400" aria-label={`${rating} out of 5 stars`}>
                    {"★".repeat(rating)}
                    <span className={isDark ? "text-white/20" : "text-zinc-300"}>
                      {"★".repeat(5 - rating)}
                    </span>
                  </div>
                ) : null}
                <blockquote className={cn("text-sm leading-relaxed", isDark ? "text-white/85" : "text-zinc-800")}>
                  {quote || "Add a customer quote"}
                </blockquote>
                {name ? (
                  <figcaption className={cn("mt-3 text-xs font-semibold", mutedClass)}>
                    — {name}
                  </figcaption>
                ) : null}
              </figure>
            );
          })}
        </div>
      ) : (
        <div
          className={cn(
            "grid place-items-center rounded-[var(--safrah-radius)] px-6 py-8 text-center text-xs",
            isDark
              ? "border border-white/15 bg-white/5 text-white/60"
              : "border border-zinc-200 bg-zinc-50 text-zinc-500",
          )}
        >
          No testimonials yet — add some in the editor.
        </div>
      )}
    </div>
  );
}
