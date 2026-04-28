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

function ToolbarButton({ children, onClick, title, ariaLabel, danger, dragProps }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      aria-label={ariaLabel || title}
      {...(dragProps || {})}
      className={cn(
        "inline-flex h-7 w-7 items-center justify-center rounded-md border text-zinc-700 transition",
        "border-transparent bg-transparent",
        "hover:bg-zinc-100 hover:text-zinc-900",
        danger && "hover:bg-red-50 hover:text-red-700",
        dragProps && "cursor-grab active:cursor-grabbing",
      )}
    >
      {children}
    </button>
  );
}

export default function SectionShell({ section, index, builder, children }) {
  const enabled = Boolean(builder?.enabled);
  const sortable = enabled && Boolean(builder?.sortable);
  const id = String(section?.id || section?.type || index);
  const sectionId = String(section?.id || id);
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

  const canDuplicate = Boolean(builder?.duplicateSection);
  const canRemove = Boolean(builder?.removeSection) && Boolean(builder?.canRemove?.(sectionId));

  return (
    <div
      ref={sortable ? sortableApi.setNodeRef : undefined}
      style={style}
      data-section-type={type}
      data-section-id={sectionId}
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
              ? "border-zinc-900/50"
              : hover
                ? "border-zinc-900/20"
                : "border-transparent",
            selected && !motionOff && highlight ? "safrah-section-highlight" : null,
          )}
        />
      ) : null}

      {/* Top overlay — Elementor-style hover toolbar */}
      {enabled ? (
        <div className="absolute -top-3 left-2 z-20 flex items-center gap-2">
          <div className="inline-flex items-center gap-1 rounded-full border border-zinc-200 bg-white px-2 py-0.5 text-[11px] font-semibold text-zinc-700 shadow-soft">
            <span
              className="inline-block h-2 w-2 rounded-full"
              style={{ background: "var(--safrah-primary)" }}
              aria-hidden="true"
            />
            {label}
          </div>

          <div
            className={cn(
              "inline-flex items-center gap-0.5 rounded-full border border-zinc-200 bg-white p-0.5 shadow-soft transition",
              selected || hover ? "opacity-100" : "opacity-0 pointer-events-none",
            )}
          >
            <ToolbarButton
              title="Drag to reorder"
              ariaLabel="Drag section"
              dragProps={
                sortable
                  ? { ...sortableApi.attributes, ...sortableApi.listeners }
                  : null
              }
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden>
                <circle cx="9" cy="6" r="1.4" />
                <circle cx="15" cy="6" r="1.4" />
                <circle cx="9" cy="12" r="1.4" />
                <circle cx="15" cy="12" r="1.4" />
                <circle cx="9" cy="18" r="1.4" />
                <circle cx="15" cy="18" r="1.4" />
              </svg>
            </ToolbarButton>

            <ToolbarButton
              title="Edit section"
              ariaLabel="Edit section"
              onClick={() => builder?.onSelect?.(sectionId)}
            >
              <svg
                viewBox="0 0 24 24"
                className="h-4 w-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden
              >
                <path d="M12 20h9" />
                <path d="M16.5 3.5a2.121 2.121 0 1 1 3 3L7 19l-4 1 1-4 12.5-12.5Z" />
              </svg>
            </ToolbarButton>

            {canDuplicate ? (
              <ToolbarButton
                title="Duplicate section"
                ariaLabel="Duplicate section"
                onClick={() => builder?.duplicateSection?.(sectionId)}
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden
                >
                  <rect x="9" y="9" width="11" height="11" rx="2" />
                  <path d="M5 15V6a2 2 0 0 1 2-2h9" />
                </svg>
              </ToolbarButton>
            ) : null}

            {canRemove ? (
              <ToolbarButton
                title="Delete section"
                ariaLabel="Delete section"
                danger
                onClick={() => builder?.removeSection?.(sectionId)}
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden
                >
                  <path d="M3 6h18" />
                  <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                  <path d="M19 6 18 20a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                  <path d="M10 11v6" />
                  <path d="M14 11v6" />
                </svg>
              </ToolbarButton>
            ) : null}
          </div>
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
          builder?.onSelect?.(sectionId);
        }}
      >
        {children}
      </div>

      {/* Add between sections */}
      {enabled ? (
        <div className="relative mt-3">
          <div className="pointer-events-none absolute left-0 right-0 top-1/2 -translate-y-1/2 border-t border-dashed border-zinc-200" />
          <div className="relative flex justify-center">
            <button
              type="button"
              onClick={() => builder?.onRequestAddAt?.(index + 1)}
              className={cn(
                "safrah-add-section-btn inline-flex h-9 items-center gap-2 rounded-full border border-zinc-200 bg-white px-3 text-xs font-semibold text-zinc-700 shadow-soft",
                "hover:bg-zinc-50",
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
