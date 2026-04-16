"use client";

import { useToastStore } from "./toastStore";
import { cn } from "./cn";

function ToastIcon({ variant }) {
  if (variant === "success") {
    return (
      <svg viewBox="0 0 24 24" className="h-4 w-4 text-emerald-600 dark:text-emerald-400" fill="none" aria-hidden="true">
        <path
          d="M20 6L9 17l-5-5"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (variant === "danger") {
    return (
      <svg viewBox="0 0 24 24" className="h-4 w-4 text-red-600 dark:text-red-400" fill="none" aria-hidden="true">
        <path d="M12 9v4m0 4h.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <path
          d="M10.3 4.3h3.4l8.3 14.4-1.7 2.9H3.7L2 18.7 10.3 4.3z"
          stroke="currentColor"
          strokeWidth="1.5"
          fill="none"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 text-zinc-600 dark:text-zinc-300" fill="none" aria-hidden="true">
      <path d="M12 8h.01M11 12h1v4h1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M12 22a10 10 0 1 0-10-10 10 10 0 0 0 10 10z" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

export function Toaster() {
  const toasts = useToastStore((s) => s.toasts);
  const dismiss = useToastStore((s) => s.dismiss);
  if (!toasts.length) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 top-3 z-[60] mx-auto flex w-[min(520px,calc(100%-1.25rem))] flex-col gap-2">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={cn(
            "pointer-events-auto flex items-start gap-3 rounded-2xl border border-zinc-200 bg-white px-4 py-3 shadow-card",
            "dark:border-white/10 dark:bg-zinc-950",
          )}
          role="status"
        >
          <div className="mt-0.5">
            <ToastIcon variant={t.variant} />
          </div>
          <div className="min-w-0 flex-1">
            {t.title ? <div className="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">{t.title}</div> : null}
            {t.message ? <div className="mt-0.5 text-sm text-zinc-600 dark:text-zinc-400">{t.message}</div> : null}
          </div>
          <button
            type="button"
            onClick={() => dismiss(t.id)}
            className="inline-flex h-8 w-8 items-center justify-center rounded-xl text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-white/10"
            aria-label="Dismiss"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
        </div>
      ))}
    </div>
  );
}

