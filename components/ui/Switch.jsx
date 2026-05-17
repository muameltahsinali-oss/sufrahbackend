"use client";

import { cn } from "./cn";

export function Switch({ checked, onChange, label, disabled = false, className }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative inline-flex h-6 w-11 rounded-full border transition-colors disabled:cursor-not-allowed disabled:opacity-60",
        checked ? "border-zinc-900 bg-zinc-900" : "border-zinc-200 bg-zinc-100",
        className,
      )}
    >
      <span
        className={cn(
          "absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-[inset-inline-start]",
          checked ? "start-[calc(100%-1.375rem)]" : "start-0.5",
        )}
      />
    </button>
  );
}
