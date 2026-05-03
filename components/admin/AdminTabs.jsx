"use client";

import { useState } from "react";
import { cn } from "../ui/cn";

/**
 * @param {{ tabs: { id: string; label: string; content: React.ReactNode }[]; className?: string }} props
 */
export function AdminTabs({ tabs, className }) {
  const [active, setActive] = useState(tabs[0]?.id ?? "");

  const panel = tabs.find((t) => t.id === active);

  return (
    <div className={cn("space-y-4", className)}>
      <div
        role="tablist"
        className="flex flex-wrap gap-1 rounded-xl border border-black/5 bg-mist/40 p-1"
      >
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={active === t.id}
            className={cn(
              "rounded-lg px-3 py-2 text-sm font-medium transition",
              active === t.id ? "bg-white text-ink shadow-sm" : "text-graphite hover:text-ink",
            )}
            onClick={() => setActive(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div role="tabpanel" className="min-h-[120px]">
        {panel?.content}
      </div>
    </div>
  );
}
