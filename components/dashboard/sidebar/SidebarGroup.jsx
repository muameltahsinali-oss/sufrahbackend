"use client";

import { cn } from "../../ui/cn";
import NavSectionChevron from "./NavSectionChevron";
import SidebarIcon from "./SidebarIcons";

export default function SidebarGroup({
  groupId,
  title,
  icon = "menu",
  expanded,
  onToggle,
  children,
  emphasized,
  dimmed,
  hasActiveChild = false,
}) {
  return (
    <div
      className={cn(
        "rounded-2xl transition-all duration-200",
        dimmed && !emphasized && "opacity-50",
        emphasized && "bg-brand/[0.04] ring-1 ring-brand/15",
      )}
    >
      <button
        type="button"
        onClick={() => onToggle(groupId)}
        className={cn(
          "flex w-full items-center gap-2.5 rounded-xl px-2 py-2 text-start transition",
          expanded || hasActiveChild
            ? "text-ink"
            : "text-graphite hover:bg-black/[0.03]",
          emphasized && "hover:bg-brand/[0.06]",
        )}
        aria-expanded={expanded}
        aria-controls={`nav-group-${groupId}`}
        id={`nav-group-trigger-${groupId}`}
      >
        <span
          className={cn(
            "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition",
            expanded || hasActiveChild ? "bg-brand/10 text-brand" : "bg-black/[0.04] text-ash",
          )}
        >
          <SidebarIcon name={icon} className="h-[18px] w-[18px]" />
        </span>
        <span className="min-w-0 flex-1 truncate text-sm font-semibold">{title}</span>
        <NavSectionChevron expanded={expanded} className={expanded ? "text-brand" : undefined} />
      </button>
      <div
        id={`nav-group-${groupId}`}
        role="region"
        aria-labelledby={`nav-group-trigger-${groupId}`}
        className={cn(
          "grid transition-[grid-template-rows,opacity] duration-200 ease-out",
          expanded ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
        )}
      >
        <div className="overflow-hidden">
          <div className="relative mt-0.5 space-y-0.5 pb-1.5 ps-1 pt-0.5 before:absolute before:bottom-2 before:top-1 before:w-px before:bg-black/8 before:start-[1.15rem]">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
