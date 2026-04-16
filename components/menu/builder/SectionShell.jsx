"use client";

import { useMemo, useState } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { cn } from "../../ui/cn";

function labelFor(type) {
  const t = String(type || "").toLowerCase();
  if (t === "featureditems") return "Featured Items";
  return t ? t[0].toUpperCase() + t.slice(1) : "Section";
}

export default function SectionShell({ section, index, builder, children }) {
  const enabled = Boolean(builder?.enabled);
  const sortable = enabled && Boolean(builder?.sortable);
  const id = String(section?.id || section?.type || index);
  const type = String(section?.type || "");
  const label = labelFor(type);

  const [hover, setHover] = useState(false);

  const selected =
    enabled &&
    builder?.selectedSectionId &&
    String(builder.selectedSectionId) === String(section?.id || "");
  const motionOff = Boolean(builder?.motion === "off");
  const highlight = Boolean(builder?.sectionHighlight !== false);
  const speed = String(builder?.animationSpeed || "normal").toLowerCase();
  const dndDur = speed === "fast" ? 200 : speed === "slow" ? 380 : 290;

  const sortableApi = useSortable({
    id,
    disabled: !sortable,
    transition:
      !sortable || motionOff
        ? undefined
        : {
            duration: dndDur,
            easing: "cubic-bezier(0.34, 1.22, 0.64, 1)",
          },
  });
  const style = useMemo(() => {
    if (!sortable) return undefined;
    return {
      transform: CSS.Transform.toString(sortableApi.transform),
      transition: sortableApi.transition,
      opacity: sortableApi.isDragging ? 0.55 : 1,
    };
  }, [sortable, sortableApi.transform, sortableApi.transition, sortableApi.isDragging]);

  return (
    <div
      ref={sortable ? sortableApi.setNodeRef : undefined}
      style={style}
      data-section-type={type}
      data-section-id={String(section?.id || id)}
      className={cn(
        "relative",
        enabled ? "group" : null,
        selected ? "z-10" : null,
      )}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      {/* Outline */}
      {enabled ? (
        <div
          className={cn(
            "pointer-events-none absolute -inset-2 rounded-[calc(var(--safrah-radius)+10px)] border transition",
            selected
              ? "border-zinc-900/50 dark:border-white/35"
              : hover
                ? "border-zinc-900/20 dark:border-white/20"
                : "border-transparent",
            selected && !motionOff && highlight ? "safrah-section-highlight" : null,
          )}
        />
      ) : null}

      {/* Top overlay */}
      {enabled ? (
        <div className="absolute -top-3 left-2 z-20 flex items-center gap-2">
          <div className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-2 py-1 text-[11px] font-semibold text-zinc-700 shadow-soft dark:border-white/10 dark:bg-zinc-950 dark:text-zinc-200">
            <span
              className="inline-block h-2 w-2 rounded-full"
              style={{ background: "var(--safrah-primary)" }}
              aria-hidden="true"
            />
            {label}
          </div>

          <button
            type="button"
            onClick={() => builder?.onSelect?.(String(section?.id || id))}
            className={cn(
              "rounded-full border border-zinc-200 bg-white px-2 py-1 text-[11px] font-semibold text-zinc-700 shadow-soft transition",
              selected ? "opacity-100" : "opacity-0 group-hover:opacity-100",
              "hover:bg-zinc-50 dark:border-white/10 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-white/10",
            )}
          >
            Edit
          </button>

          {/* Drag handle */}
          <button
            type="button"
            {...(sortable ? sortableApi.attributes : null)}
            {...(sortable ? sortableApi.listeners : null)}
            className={cn(
              "touch-manipulation cursor-grab rounded-full border border-zinc-200 bg-white px-2 py-1 text-[11px] font-semibold text-zinc-700 shadow-soft transition",
              selected ? "opacity-100" : "opacity-0 group-hover:opacity-100",
              "active:cursor-grabbing",
              "hover:bg-zinc-50 dark:border-white/10 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-white/10",
            )}
            aria-label="Drag section"
            title="Drag to reorder"
          >
            ⠿
          </button>
        </div>
      ) : null}

      {/* Body */}
      <div
        onClick={(e) => {
          if (!enabled) return;
          // avoid selecting when clicking interactive controls inside
          const target = e.target;
          if (target && typeof target.closest === "function") {
            if (target.closest("button,a,input,select,textarea")) return;
          }
          builder?.onSelect?.(String(section?.id || id));
        }}
      >
        {children}
      </div>

      {/* Add between sections */}
      {enabled ? (
        <div className="relative mt-3">
          <div className="pointer-events-none absolute left-0 right-0 top-1/2 -translate-y-1/2 border-t border-dashed border-zinc-200 dark:border-white/10" />
          <div className="relative flex justify-center">
            <button
              type="button"
              onClick={() => builder?.onRequestAddAt?.(index + 1)}
              className={cn(
                "safrah-add-section-btn inline-flex h-9 items-center gap-2 rounded-full border border-zinc-200 bg-white px-3 text-xs font-semibold text-zinc-700 shadow-soft",
                "hover:bg-zinc-50 dark:border-white/10 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-white/10",
                motionOff && "opacity-100",
              )}
            >
              +
              <span>Add section</span>
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

