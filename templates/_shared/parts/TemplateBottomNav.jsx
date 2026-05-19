"use client";

import { forwardRef, useRef } from "react";
import { createPortal } from "react-dom";
import { cn } from "../../../components/ui/cn";

const TemplateBottomNav = forwardRef(function TemplateBottomNav(
  {
    props,
    activeKey,
    onNavigate,
    cartCount,
    tone = "light",
    contained = false,
    className,
  },
  ref,
) {
  const anchorRef = useRef(null);
  const style = String(props?.style || "floating").toLowerCase();
  const items = Array.isArray(props?.items) ? props.items : [];
  function inferIconFromItem(item) {
    const id = String(item?.id || "").toLowerCase();
    const target = String(item?.target || "").toLowerCase();
    const label = String(item?.label || "").toLowerCase();
    const joined = `${id}|${target}|${label}`;
    if (joined.includes("cart") || joined.includes("basket") || joined.includes("السلة")) return "cart";
    if (joined.includes("about") || joined.includes("info") || joined.includes("عن المطعم")) return "info";
    if (joined.includes("review") || joined.includes("rating") || joined.includes("التقييم")) return "star";
    if (joined.includes("menu") || joined.includes("categories") || joined.includes("القائمة")) return "menu";
    if (joined.includes("search") || joined.includes("بحث")) return "search";
    if (joined.includes("popular")) return "heart";
    if (joined.includes("home") || joined.includes("الرئيسية")) return "home";
    if (joined.includes("restaurant") || joined.includes("مطعم")) return "store";
    if (joined.includes("account") || joined.includes("profile")) return "user";
    return "";
  }
  const safeItems = (
    items.length
      ? items
      : [
          { id: "home", label: "الرئيسية", target: "home", icon: "home", enabled: true },
          { id: "popular", label: "الأكثر طلبًا", target: "popular", icon: "heart", enabled: true },
          { id: "menu", label: "القائمة", target: "menu", icon: "menu", enabled: true },
          { id: "account", label: "الحساب", target: "account", icon: "user", enabled: true },
        ]
  )
    .map((it) => {
      if (!it || typeof it !== "object") return it;
      const iconRaw = String(it.icon || "").trim();
      return {
        ...it,
        icon: iconRaw || inferIconFromItem(it) || "menu",
      };
    })
    .filter((it) => it && it.enabled !== false);

  const activeIdx = Math.max(0, safeItems.findIndex((it) => String(it.id) === String(activeKey || "")));
  const slotPct = 100 / safeItems.length;
  const insetPx = style === "minimal" ? 4 : 6;
  const bubbleLeft = `calc(${activeIdx * slotPct}% + ${insetPx}px)`;
  const bubbleWidth = `calc(${slotPct}% - ${insetPx * 2}px)`;
  const darkTone = tone === "dark" || tone === "neon";
  const portalTarget =
    typeof document === "undefined"
      ? null
      : contained
        ? document.querySelector(".editor-phone-shell") ||
          document.querySelector(".editor-phone-screen")
        : document.getElementById("safrah-bottom-nav-mount");

  if (safeItems.length === 0) return null;

  function iconNode(icon) {
    const name = String(icon || "").toLowerCase();
    if (name === "home") {
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 10.5 12 4l9 6.5" />
          <path d="M6.5 9.5V20h11V9.5" />
        </svg>
      );
    }
    if (name === "heart" || name === "popular") {
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" />
        </svg>
      );
    }
    if (name === "cart" || name === "basket") {
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="9" cy="20" r="1.6" />
          <circle cx="18" cy="20" r="1.6" />
          <path d="M3 4h2l2.1 11h11.7l1.6-7H7" />
        </svg>
      );
    }
    if (name === "search") {
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
      );
    }
    if (name === "menu" || name === "list") {
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 7h16" />
          <path d="M4 12h16" />
          <path d="M4 17h16" />
        </svg>
      );
    }
    if (name === "info" || name === "about") {
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 10v6" />
          <path d="M12 7h.01" />
        </svg>
      );
    }
    if (name === "star" || name === "reviews") {
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="m12 3.6 2.58 5.24 5.79.84-4.18 4.08.99 5.77L12 16.8l-5.18 2.73.99-5.77L3.63 9.68l5.79-.84L12 3.6Z" />
        </svg>
      );
    }
    if (name === "store" || name === "building" || name === "restaurant") {
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 8.5h16v11h-16z" />
          <path d="M7 8.5V5h10v3.5" />
          <path d="M9 19v-4h6v4" />
        </svg>
      );
    }
    return (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="8" r="4" />
        <path d="M4 20a8 8 0 0 1 16 0" />
      </svg>
    );
  }

  const editorialShell = (
    <div
      ref={ref}
      className={cn(
        contained
          ? "absolute inset-x-0 bottom-0 z-[220] mx-auto w-full"
          : "fixed inset-x-0 bottom-0 z-30 mx-auto w-full max-w-md sm:max-w-lg lg:max-w-xl",
        className,
      )}
    >
      <div
        className={cn(
          "w-full border-t px-2 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom,0px))]",
          darkTone ? "border-white/10 bg-zinc-950 text-zinc-100" : "border-zinc-200 bg-white text-zinc-900",
        )}
      >
        <div
          className="grid gap-1"
          style={{ gridTemplateColumns: `repeat(${Math.max(1, Math.min(4, safeItems.length))}, minmax(0, 1fr))` }}
        >
          {safeItems.slice(0, 4).map((item, idx) => {
            const key = String(item.id || `item-${idx + 1}`);
            const label = String(item.label || key);
            const target = String(item.target || key);
            const active = key === String(activeKey || "");
            const isCart = String(item.icon || "").toLowerCase() === "cart" || target === "cart";
            return (
              <button
                key={key}
                type="button"
                className={cn(
                  "relative flex min-h-[52px] flex-col items-center justify-center gap-1 rounded-[var(--safrah-radius)] px-1 py-1.5 transition",
                  active
                    ? darkTone
                      ? "text-white"
                      : "text-zinc-950"
                    : darkTone
                      ? "text-zinc-400 hover:text-zinc-200"
                      : "text-zinc-500 hover:text-zinc-800",
                )}
                onClick={() => onNavigate?.({ key, target })}
                aria-label={label}
              >
                <span className="relative grid place-items-center" aria-hidden="true">
                  {iconNode(item.icon)}
                  {isCart && Number(cartCount || 0) > 0 ? (
                    <span
                      className={cn(
                        "absolute -right-2 -top-2 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full px-1 text-[10px] font-bold leading-none",
                        darkTone ? "bg-white text-zinc-950" : "bg-zinc-950 text-white",
                      )}
                    >
                      {Number(cartCount) > 9 ? "9+" : Number(cartCount)}
                    </span>
                  ) : null}
                </span>
                <span className="text-[10px] font-semibold uppercase tracking-[0.11em]">{label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );

  const classicShell = (
    <div
      ref={ref}
      className={cn(
        contained
          ? style === "docked"
            ? "absolute inset-x-0 bottom-0 z-[220] mx-auto w-full px-2 pb-2"
            : "absolute inset-x-0 bottom-3 z-[220] mx-auto w-full px-2"
          : "fixed inset-x-0 z-30 mx-auto w-full max-w-md px-3 sm:max-w-lg sm:px-4 lg:max-w-xl lg:px-5",
        !contained &&
          (style === "docked"
            ? "bottom-0 pb-[max(0.6rem,env(safe-area-inset-bottom,0px))]"
            : "bottom-4"),
        className,
      )}
    >
      <div
        className={cn(
          "relative mx-auto w-full max-w-sm overflow-hidden text-white shadow-card ring-1 backdrop-blur",
          style === "docked" ? "rounded-2xl px-1.5 py-1.5" : "rounded-full px-1.5 py-1.5",
          darkTone ? "ring-white/10" : "ring-black/10",
        )}
        style={{
          background:
            style === "minimal"
              ? darkTone
                ? "color-mix(in oklab, #0b0b0c 86%, var(--safrah-primary) 14%)"
                : "color-mix(in oklab, var(--safrah-primary) 84%, white 16%)"
              : "color-mix(in oklab, var(--safrah-primary) 92%, black 8%)",
        }}
      >
        <div
          className={cn(
            "pointer-events-none absolute inset-y-1.5 rounded-full bg-white shadow-soft transition-[left,right,width] duration-300 ease-out motion-reduce:transition-none",
          )}
          style={{ insetInlineStart: bubbleLeft, width: bubbleWidth }}
          aria-hidden="true"
        />
        <div className="relative z-10 flex items-center">
          {safeItems.map((item, idx) => {
            const key = String(item.id || `item-${idx + 1}`);
            const label = String(item.label || key);
            const target = String(item.target || key);
            const active = key === String(activeKey || "");
            const isCart = String(item.icon || "").toLowerCase() === "cart" || target === "cart";
            return (
              <button
                key={key}
                type="button"
                className={cn(
                  "relative flex h-11 min-h-[44px] flex-1 items-center justify-center gap-2 rounded-full px-2 transition duration-200",
                  "active:scale-[0.97] motion-reduce:transition-none motion-reduce:transform-none",
                  active ? "text-zinc-900" : "text-white/90 hover:text-white",
                )}
                onClick={() => onNavigate?.({ key, target })}
                aria-label={label}
              >
                <span
                  className={cn(
                    "relative grid h-9 w-9 place-items-center rounded-full transition-transform duration-200 motion-reduce:transition-none",
                    active ? "-translate-y-[1px] scale-[1.06]" : "scale-100",
                  )}
                  aria-hidden="true"
                >
                  {iconNode(item.icon)}
                  {isCart && Number(cartCount || 0) > 0 ? (
                    <span
                      className={cn(
                        "absolute -right-0.5 -top-0.5 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full px-1 text-[10px] font-bold leading-none",
                        active ? "bg-zinc-900 text-white" : "bg-white text-zinc-900",
                      )}
                    >
                      {Number(cartCount) > 9 ? "9+" : Number(cartCount)}
                    </span>
                  ) : null}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );

  const navShell = style === "editorial" ? editorialShell : classicShell;

  if (contained) {
    return (
      <>
        <div ref={anchorRef} className="hidden" aria-hidden />
        {portalTarget ? createPortal(navShell, portalTarget) : navShell}
      </>
    );
  }

  if (portalTarget) return createPortal(navShell, portalTarget);
  return navShell;
});

TemplateBottomNav.displayName = "TemplateBottomNav";

export default TemplateBottomNav;
