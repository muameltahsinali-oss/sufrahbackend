"use client";

import Link from "next/link";
import { cn } from "../ui/cn";

/**
 * @param {{
 *   actions: { href: string; label: string; variant?: "primary" | "secondary" }[];
 *   className?: string;
 * }} props
 */
export function QuickActions({ actions, className }) {
  return (
    <div className={cn("flex flex-wrap gap-2", className)}>
      {actions.map((a) => (
        <Link
          key={a.href + a.label}
          href={a.href}
          className={cn(
            "inline-flex min-h-10 items-center justify-center rounded-xl px-4 text-sm font-semibold shadow-sm transition",
            a.variant === "primary"
              ? "bg-ink text-white hover:opacity-95"
              : "border border-black/10 bg-white text-ink hover:bg-mist",
          )}
        >
          {a.label}
        </Link>
      ))}
    </div>
  );
}
