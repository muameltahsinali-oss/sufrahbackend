"use client";

import { cn } from "../../../components/ui/cn";
import { useI18n } from "../../../lib/i18n/useI18n";

/**
 * NotificationsBell — small accessible icon button used in template
 * headers/heros. When `hasActive` is true it shows a colored dot to
 * hint that there is an in-flight order to track.
 *
 * Props:
 * - onClick: () => void
 * - hasActive?: boolean
 * - tone?: "light" | "dark"
 * - className?: string
 */
export default function NotificationsBell({ onClick, hasActive = false, tone = "light", className }) {
  const { t } = useI18n();
  const isDark = tone === "dark";
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={t("nav.notifications")}
      className={cn(
        "relative grid h-10 w-10 place-items-center rounded-full shadow-soft ring-1 transition",
        isDark
          ? "bg-white/10 text-white ring-white/15 hover:bg-white/15"
          : "bg-white text-zinc-700 ring-black/5 hover:bg-zinc-50",
        className,
      )}
    >
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d="M15 17h5l-1.4-1.4A2 2 0 0 1 18 14.2V11a6 6 0 1 0-12 0v3.2c0 .5-.2 1-.6 1.4L4 17h5" />
        <path d="M9.5 19a2.5 2.5 0 0 0 5 0" />
      </svg>
      {hasActive ? (
        <span
          className={cn(
            "absolute right-2 top-2 inline-flex h-2.5 w-2.5 rounded-full",
            "bg-rose-500 ring-2",
            isDark ? "ring-zinc-900" : "ring-white",
          )}
          aria-hidden="true"
        />
      ) : null}
    </button>
  );
}
