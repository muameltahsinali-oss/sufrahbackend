"use client";

import Link from "next/link";
import { cn } from "./cn";

/**
 * Branded empty/error state for route-level screens (error.js, gates, not-found).
 */
export default function RouteErrorCard({ title, description, primaryAction, secondaryAction, className }) {
  return (
    <div
      className={cn(
        "flex min-h-dvh flex-col items-center justify-center bg-paper px-4 py-12 text-center",
        className,
      )}
    >
      <div className="w-full max-w-md rounded-2xl border border-black/10 bg-white p-6 shadow-sm sm:p-8">
        <h1 className="text-xl font-semibold tracking-tight text-ink">{title}</h1>
        {description ? <p className="mt-2 text-sm leading-relaxed text-graphite">{description}</p> : null}
        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
          {primaryAction}
          {secondaryAction}
        </div>
      </div>
    </div>
  );
}

function actionClassName(variant = "primary") {
  return cn(
    "inline-flex min-h-11 w-full items-center justify-center rounded-xl px-4 text-sm font-semibold shadow-sm transition sm:w-auto",
    variant === "primary"
      ? "bg-ink text-white hover:opacity-90"
      : "border border-black/10 bg-white text-ink hover:bg-mist",
  );
}

export function RouteErrorButton({ children, onClick, href, variant = "primary" }) {
  const cls = actionClassName(variant);
  if (href) {
    return (
      <Link href={href} className={cls}>
        {children}
      </Link>
    );
  }
  return (
    <button type="button" onClick={onClick} className={cls}>
      {children}
    </button>
  );
}
