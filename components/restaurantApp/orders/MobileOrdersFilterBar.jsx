"use client";

import { FILTER_TABS } from "../../../lib/orders/workflow";
import { cn } from "../../ui/cn";

const LABELS = {
  all: "الكل",
  new: "جديد",
  kitchen: "مطبخ",
  delivery: "توصيل",
  done: "منتهي",
  cancelled: "ملغي",
};

export default function MobileOrdersFilterBar({ filterId, setFilterId, filterCounts, t }) {
  return (
    <div className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1 pt-0.5 [scrollbar-width:none]">
      {FILTER_TABS.map((tab) => {
        const active = filterId === tab.id;
        const count = filterCounts?.[tab.id] ?? 0;
        const label = t(`orders.filter.${tab.id}`) === `orders.filter.${tab.id}` ? LABELS[tab.id] || tab.id : t(`orders.filter.${tab.id}`);
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilterId(tab.id)}
            className={cn(
              "shrink-0 rounded-full px-3.5 py-2 text-xs font-bold transition active:scale-[0.97]",
              active ? "bg-zinc-900 text-white" : "bg-white text-zinc-600 ring-1 ring-zinc-200",
            )}
          >
            {label}
            {count > 0 ? <span className={cn("ms-1", active ? "text-white/80" : "text-zinc-400")}>{count}</span> : null}
          </button>
        );
      })}
    </div>
  );
}
