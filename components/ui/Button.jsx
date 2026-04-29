"use client";

import { cn } from "./cn";
import { useI18n } from "../../lib/i18n/useI18n";

const VARIANTS = {
  primary:
    "bg-[#be0018] text-white shadow-sm hover:bg-[#a30014] focus-visible:ring-[#be0018]/35",
  secondary:
    "bg-zinc-100 text-zinc-900 hover:bg-zinc-200 focus-visible:ring-zinc-900/15",
  ghost:
    "bg-transparent text-zinc-700 hover:bg-zinc-100 focus-visible:ring-zinc-900/10",
  danger:
    "bg-red-600 text-white hover:bg-red-500 focus-visible:ring-red-500/30",
};

const SIZES = {
  sm: "h-9 px-3 text-sm",
  md: "h-10 px-4 text-sm",
  lg: "h-11 px-5 text-[15px]",
};

export function Button({
  variant = "primary",
  size = "md",
  className,
  loading,
  children,
  ...props
}) {
  const { t } = useI18n();
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-xl font-medium transition",
        "focus-visible:outline-none focus-visible:ring-2",
        "disabled:pointer-events-none disabled:opacity-50",
        VARIANTS[variant] || VARIANTS.primary,
        SIZES[size] || SIZES.md,
        className,
      )}
      aria-busy={loading ? "true" : "false"}
      {...props}
    >
      {loading ? (
        <span className="inline-flex items-center gap-2">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent opacity-80" />
          <span className="sr-only">{t("common.loading")}</span>
        </span>
      ) : null}
      <span className={cn(loading ? "opacity-90" : null)}>{children}</span>
    </button>
  );
}

