"use client";

import { cn } from "../../../components/ui/cn";
import EditableText from "../../../components/menu/builder/EditableText";

/**
 * Image gallery section. Universal across all templates — `tone` controls
 * surface color so it sits well on light/dark/neon templates.
 *
 * @param {Object} props
 * @param {Object} [props.props]                section-row props
 * @param {string} [props.sectionId]
 * @param {Object} [props.builder]
 * @param {boolean}[props.builderEnabled]
 * @param {'light'|'dark'|'neon'} [props.tone]
 */
export default function Gallery({ props, sectionId, builder, builderEnabled, tone = "light" }) {
  const sk = sectionId || "gallery";
  const title = String(props?.title || "");
  const cols = props?.cols === 2 || props?.cols === 4 ? props.cols : 3;
  const images = Array.isArray(props?.images) ? props.images.filter(Boolean) : [];
  if (images.length === 0 && !builderEnabled) return null;

  const isDark = tone === "dark" || tone === "neon";
  const titleClass = isDark ? "text-white" : "text-zinc-900";
  const placeholderClass = isDark
    ? "border border-white/15 bg-white/5 text-white/60"
    : "border border-zinc-200 bg-zinc-50 text-zinc-500";

  const colsClass =
    cols === 2
      ? "grid-cols-2"
      : cols === 4
        ? "grid-cols-2 sm:grid-cols-3 md:grid-cols-4"
        : "grid-cols-2 md:grid-cols-3";

  return (
    <div className="mt-8">
      {(title || builderEnabled) && (
        <EditableText
          enabled={builderEnabled}
          value={title}
          placeholder="Gallery title"
          className={cn("mb-3 text-base font-semibold", titleClass)}
          onCommit={(v) => builder?.updateSectionProps?.(sk, { title: String(v || "") })}
        />
      )}

      {images.length > 0 ? (
        <div className={cn("grid gap-3", colsClass)}>
          {images.map((img, idx) => {
            const url = String(img?.url || "").trim();
            const alt = String(img?.alt || "").trim();
            return (
              <div
                key={`${sk}-${idx}-${url}`}
                className={cn(
                  "relative aspect-square overflow-hidden rounded-[var(--safrah-radius)]",
                  isDark ? "bg-zinc-900" : "bg-zinc-100",
                )}
              >
                {url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={url}
                    alt={alt}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-300 hover:scale-[1.03]"
                  />
                ) : (
                  <div className="grid h-full w-full place-items-center text-xs text-zinc-400">
                    {alt || `${idx + 1}`}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div
          className={cn(
            "grid place-items-center rounded-[var(--safrah-radius)] px-6 py-10 text-center text-xs",
            placeholderClass,
          )}
        >
          No images yet — add some in the editor.
        </div>
      )}
    </div>
  );
}
