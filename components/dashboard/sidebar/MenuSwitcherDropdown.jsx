"use client";

import { cn } from "../../ui/cn";
import SidebarIcon from "./SidebarIcons";

export default function MenuSwitcherDropdown({ label, active, options, onPick, emptyLabel, isAr, activeMenuId, createLabel, onCreateNew }) {
  const isRtl =
    typeof isAr === "boolean"
      ? isAr
      : typeof document !== "undefined" && document.documentElement.dir === "rtl";

  return (
    <div className="group relative">
      <button
        type="button"
        className={cn(
          "flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition",
          active ? "bg-mist text-ink shadow-sm" : "text-graphite hover:bg-mist",
        )}
      >
        <SidebarIcon name="menu" className={active ? "text-ink" : ""} />
        <span className="min-w-0 flex-1 truncate text-start">{label}</span>
        <svg viewBox="0 0 24 24" className="h-4 w-4 opacity-70" fill="none" aria-hidden="true">
          <path d={isRtl ? "M14 7l-5 5 5 5" : "M10 7l5 5-5 5"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </button>

      <div
        className={cn(
          "pointer-events-none absolute start-0 top-full z-50 mt-1 w-full min-w-[15rem] rounded-xl border border-black/5 bg-white p-1 opacity-0 shadow-xl transition duration-150 group-hover:pointer-events-auto group-hover:opacity-100 group-focus-within:pointer-events-auto group-focus-within:opacity-100 md:top-0 md:mt-0 md:w-64",
          isRtl
            ? "md:end-full md:me-2 md:translate-x-1 group-hover:md:translate-x-0 group-focus-within:md:translate-x-0"
            : "md:start-full md:ms-2 md:-translate-x-1 group-hover:md:translate-x-0 group-focus-within:md:translate-x-0",
        )}
      >
        {options.length ? (
          <>
            {options.map((o) => {
              const selected = String(activeMenuId || "") === String(o.id);
              return (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => onPick(o)}
                  className={cn(
                    "flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-start text-sm transition",
                    selected ? "bg-mist text-ink" : "text-graphite hover:bg-mist",
                  )}
                >
                  <span className="truncate">{o.name}</span>
                  <span className="text-[11px] text-ash">#{o.id}</span>
                </button>
              );
            })}
            {createLabel && onCreateNew ? (
              <button
                type="button"
                onClick={onCreateNew}
                className="mt-1 flex w-full items-center gap-2 rounded-lg border border-dashed border-silver px-2.5 py-2 text-start text-sm font-semibold text-ink transition hover:bg-mist"
              >
                {createLabel}
              </button>
            ) : null}
          </>
        ) : (
          <>
            <div className="px-2.5 py-2 text-xs text-ash">{emptyLabel}</div>
            {createLabel && onCreateNew ? (
              <button
                type="button"
                onClick={onCreateNew}
                className="mt-1 flex w-full items-center gap-2 rounded-lg border border-dashed border-silver px-2.5 py-2 text-start text-sm font-semibold text-ink transition hover:bg-mist"
              >
                {createLabel}
              </button>
            ) : null}
          </>
        )}
      </div>
    </div>
  );
}
