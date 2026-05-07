"use client";

import { cn } from "../../../components/ui/cn";

export default function TemplateBottomNav({
  props,
  sectionId,
  builder,
  builderEnabled,
  activeKey,
  onNavigate,
  className,
}) {
  const sk = sectionId || "bottomDock";
  const style = String(props?.style || "floating").toLowerCase();
  const items = Array.isArray(props?.items) ? props.items : [];
  const safeItems = (items.length ? items : [
    { id: "home", label: "Home", target: "hero", enabled: true },
    { id: "popular", label: "Popular", target: "featureditems", enabled: true },
    { id: "menu", label: "Menu", target: "categories", enabled: true },
    { id: "more", label: "More", target: "footer", enabled: true },
  ]).filter((it) => it && it.enabled !== false);

  if (safeItems.length === 0) return null;

  const shellClass = style === "docked"
    ? "rounded-2xl"
    : style === "minimal"
      ? "rounded-full px-1"
      : "rounded-full";

  return (
    <div className={cn(className)}>
      <div className={cn("flex items-center justify-between px-2 py-2 text-xs text-white shadow-card", shellClass)} style={{ background: "var(--safrah-primary)" }}>
        {safeItems.map((item, idx) => {
          const key = String(item.id || `item-${idx + 1}`);
          const label = String(item.label || key);
          const target = String(item.target || "");
          const active = key === String(activeKey || "");
          return (
            <button
              key={key}
              type="button"
              className={cn(
                "inline-flex min-w-[64px] items-center justify-center rounded-full px-3 py-2 font-semibold transition",
                active ? "bg-white text-zinc-900" : "bg-transparent text-white/90 hover:bg-white/10",
              )}
              onClick={() => onNavigate?.({ key, target })}
              onDoubleClick={() => {
                if (!builderEnabled) return;
                const next = [...safeItems];
                next[idx] = { ...next[idx], label: `${label}` };
                builder?.updateSectionProps?.(sk, { items: next });
              }}
            >
              {label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
