"use client";

import { cn } from "../../ui/cn";
import { FILTER_TABS } from "../../../lib/orders/workflow";

export default function OrdersFilterBar({ filterId, onFilterChange, counts, t }) {
  return (
    <div className="flex flex-wrap gap-2 border-b border-zinc-200 pb-3">
      {FILTER_TABS.map((tab) => {
        const count = counts[tab.id] ?? 0;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onFilterChange(tab.id)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium transition",
              filterId === tab.id
                ? "bg-zinc-900 text-white"
                : "bg-zinc-100 text-zinc-700 hover:bg-zinc-200",
            )}
          >
            <span>{t(`orders.filter.${tab.id}`)}</span>
            {count > 0 ? (
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 text-[10px] font-bold",
                  filterId === tab.id ? "bg-white/20 text-white" : "bg-white text-zinc-600",
                )}
              >
                {count}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
