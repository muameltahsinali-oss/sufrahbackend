"use client";

import { cn } from "../../ui/cn";
import NavSectionChevron from "./NavSectionChevron";

export default function SidebarGroup({
  groupId,
  title,
  expanded,
  onToggle,
  children,
  emphasized,
  dimmed,
}) {
  return (
    <div
      className={cn(
        "rounded-xl transition-opacity duration-200",
        dimmed && !emphasized && "opacity-55",
        emphasized && "ring-1 ring-brand/20 bg-mist/40",
      )}
    >
      <button
        type="button"
        onClick={() => onToggle(groupId)}
        className={cn(
          "flex w-full items-center gap-2 rounded-lg px-2 py-2.5 text-start transition",
          emphasized ? "hover:bg-mist/60" : "hover:bg-mist/80",
        )}
        aria-expanded={expanded}
        aria-controls={`nav-group-${groupId}`}
        id={`nav-group-trigger-${groupId}`}
      >
        <NavSectionChevron expanded={expanded} />
        <div
          className={cn(
            "px-0.5 pb-0 text-xs font-semibold uppercase tracking-wide",
            emphasized ? "text-ink" : "text-ash",
          )}
        >
          {title}
        </div>
      </button>
      {expanded ? (
        <div className="mt-1 space-y-0.5 ps-1" id={`nav-group-${groupId}`} role="region">
          {children}
        </div>
      ) : null}
    </div>
  );
}
