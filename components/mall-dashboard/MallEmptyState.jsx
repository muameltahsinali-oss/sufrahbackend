"use client";

import Link from "next/link";
import { Button } from "../ui/Button";

/**
 * @param {{ title: string, description?: string, actionLabel?: string, actionHref?: string, onAction?: () => void }} props
 */
export default function MallEmptyState({ title, description, actionLabel, actionHref, onAction }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand/10 text-brand">
        <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" aria-hidden>
          <path d="M3 9h18M3 15h18M8 3v18M16 3v18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      </div>
      <p className="text-sm font-semibold text-ink">{title}</p>
      {description ? <p className="mt-1 max-w-sm text-sm text-graphite">{description}</p> : null}
      {actionLabel && actionHref ? (
        <Link href={actionHref} className="mt-4">
          <Button type="button">{actionLabel}</Button>
        </Link>
      ) : null}
      {actionLabel && onAction && !actionHref ? (
        <Button type="button" className="mt-4" onClick={onAction}>
          {actionLabel}
        </Button>
      ) : null}
    </div>
  );
}
