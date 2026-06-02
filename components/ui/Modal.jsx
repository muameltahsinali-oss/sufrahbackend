"use client";

import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useI18n } from "../../lib/i18n/useI18n";
import { cn } from "./cn";

function getFocusableElements(container) {
  if (!container) return [];
  const sel =
    'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
  return Array.from(container.querySelectorAll(sel)).filter(
    (el) => el.offsetParent !== null || el === document.activeElement,
  );
}

export function Modal({ open, title, description, onClose, children, className }) {
  const { t } = useI18n();
  const panelRef = useRef(null);
  const previouslyFocused = useRef(null);
  const titleId = useId();
  const descriptionId = useId();
  const [mounted, setMounted] = useState(false);

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e) {
      if (e.key === "Escape") onClose?.();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  useEffect(() => {
    if (!open) {
      const el = previouslyFocused.current;
      if (el && typeof el.focus === "function") {
        setTimeout(() => el.focus(), 0);
      }
      previouslyFocused.current = null;
      return;
    }

    previouslyFocused.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;

    const panel = panelRef.current;
    if (!panel) return;

    const focusables = getFocusableElements(panel);
    const first = focusables[0];
    if (first) first.focus();

    function onKeyDown(e) {
      if (e.key !== "Tab" || !panel) return;
      const nodes = getFocusableElements(panel);
      if (nodes.length === 0) return;
      const idx = nodes.indexOf(document.activeElement);
      if (e.shiftKey) {
        if (idx <= 0) {
          e.preventDefault();
          nodes[nodes.length - 1].focus();
        }
      } else if (idx === nodes.length - 1 || idx === -1) {
        e.preventDefault();
        nodes[0].focus();
      }
    }

    panel.addEventListener("keydown", onKeyDown);
    return () => panel.removeEventListener("keydown", onKeyDown);
  }, [open]);

  if (!open || !mounted) return null;
  return createPortal(
    <div className="fixed inset-0 z-50 overflow-y-auto overflow-x-hidden">
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-[2px]"
        onClick={() => onClose?.()}
        aria-hidden="true"
      />
      <div className="relative flex min-h-full justify-center px-2 py-4 sm:px-4 sm:py-12">
        <div
          ref={panelRef}
          className={cn(
            "relative z-10 flex w-full max-w-[min(640px,calc(100%-1.25rem))] flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-card",
            "max-h-[min(92dvh,calc(100vh-1rem))] sm:max-h-[min(90dvh,calc(100vh-2rem))]",
            className,
          )}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          aria-describedby={description ? descriptionId : undefined}
        >
          <div className="flex shrink-0 items-start justify-between gap-3 border-b border-zinc-200/70 px-5 py-4">
            <div className="min-w-0">
              <div id={titleId} className="truncate text-sm font-semibold text-zinc-900">
                {title}
              </div>
              {description ? (
                <div id={descriptionId} className="mt-1 text-sm text-zinc-600">
                  {description}
                </div>
              ) : null}
            </div>
            <button
              type="button"
              onClick={() => onClose?.()}
              className="inline-flex h-11 min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl text-zinc-600 transition hover:bg-zinc-100"
              aria-label={t("common.close")}
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </button>
          </div>
          <div
            className={cn(
              "min-h-0 flex-1 overflow-y-auto overscroll-contain p-5",
              "pb-[max(1.25rem,env(safe-area-inset-bottom,0px))]",
              "[-webkit-overflow-scrolling:touch]",
            )}
          >
            {children}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
