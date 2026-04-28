"use client";

const HEIGHTS = {
  sm: "h-6",
  md: "h-12",
  lg: "h-20",
  xl: "h-32",
};

/**
 * Pure vertical breathing room. Honors `props.height` ('sm'|'md'|'lg'|'xl').
 * In builder mode shows a faint dashed outline so the user can locate it.
 */
export default function Spacer({ props, builderEnabled }) {
  const heightKey = String(props?.height || "md").toLowerCase();
  const cls = HEIGHTS[heightKey] || HEIGHTS.md;
  return (
    <div
      className={`${cls} ${builderEnabled ? "rounded-md border border-dashed border-zinc-300/70 bg-zinc-50/40" : ""}`}
      aria-hidden
    />
  );
}
