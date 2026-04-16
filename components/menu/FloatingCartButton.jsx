"use client";

import { cn } from "../ui/cn";
import { useI18n } from "../../lib/i18n/useI18n";

export default function FloatingCartButton({ runtime, alwaysVisible = false, variant = "default" }) {
  const { t } = useI18n();
  if (!runtime.orderingEnabled) return null;
  if (!alwaysVisible && runtime.cartLines.length === 0) return null;

  const isSpace = variant === "space";

  function onActivate() {
    if (alwaysVisible && runtime.cartLines.length === 0) {
      document.getElementById("street-menu")?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    runtime.setCheckoutOpen(true);
  }

  const total = runtime.formatMoney(runtime.cartTotal);

  if (isSpace) {
    return (
      <button
        type="button"
        onClick={onActivate}
        className={cn(
          "safrah-space-cart-btn fixed bottom-4 right-4 z-40 flex h-16 w-16 items-center justify-center rounded-full transition hover:scale-[1.05] active:scale-[0.96] sm:bottom-6 sm:right-6",
          alwaysVisible ? "z-50" : "sm:hidden",
        )}
        style={{
          background: "linear-gradient(145deg, color-mix(in srgb, var(--safrah-primary, #00e5ff) 92%, white), color-mix(in srgb, var(--safrah-accent, #7c3aed) 75%, #0b0f1a))",
        }}
        aria-label={runtime.cartLines.length === 0 ? t("checkout.browseMenu") : t("checkout.openCart")}
      >
        <span className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.35),transparent_55%)] opacity-70" aria-hidden />
        <svg viewBox="0 0 24 24" width="26" height="26" className="relative z-[1] text-[#0B0F1A]" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <path d="M6 6h15l-1.5 9h-12z" strokeLinejoin="round" />
          <path d="M6 6 5 3H2" strokeLinecap="round" />
          <circle cx="9" cy="20" r="1.5" fill="currentColor" stroke="none" />
          <circle cx="18" cy="20" r="1.5" fill="currentColor" stroke="none" />
        </svg>
        <span className="absolute -right-1 -top-1 z-[2] grid min-h-[22px] min-w-[22px] place-items-center rounded-full bg-[#0B0F1A] px-1.5 text-[11px] font-bold text-cyan-300 ring-2 ring-cyan-400/50">
          {runtime.cartCount}
        </span>
        {runtime.cartLines.length > 0 ? (
          <span className="pointer-events-none absolute -bottom-8 left-1/2 z-[1] max-w-[140px] -translate-x-1/2 truncate text-[10px] font-semibold text-white/80" title={total}>
            {total}
          </span>
        ) : null}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onActivate}
      className={cn(
        "fixed bottom-4 right-4 z-40 inline-flex items-center gap-2 rounded-full px-4 py-3 text-sm font-semibold text-white shadow-card transition hover:scale-[1.02] active:scale-[0.98]",
        alwaysVisible ? "z-50 min-h-[52px] shadow-2xl sm:bottom-6 sm:right-6" : "sm:hidden",
      )}
      style={{ background: "var(--safrah-primary)" }}
      aria-label={runtime.cartLines.length === 0 ? t("checkout.browseMenu") : t("checkout.openCart")}
    >
      <span>{t("checkout.cartFab")}</span>
      <span className="grid h-6 min-w-6 place-items-center rounded-full bg-white/20 px-2 text-xs font-bold">{runtime.cartCount}</span>
      <span className="text-xs font-semibold text-white/90">{total}</span>
    </button>
  );
}

