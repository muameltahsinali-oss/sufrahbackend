"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "../../ui/Button";
import { cn } from "../../ui/cn";

function MoreMenuItem({ children, onClick, danger = false, disabled = false }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-start text-sm transition",
        danger
          ? "text-red-700 hover:bg-red-50 disabled:opacity-50"
          : "text-zinc-800 hover:bg-zinc-50 disabled:opacity-50",
      )}
    >
      {children}
    </button>
  );
}

export default function CatalogToolbar({
  t,
  stats,
  searchQuery,
  onSearchChange,
  disabled = false,
  canAddItem = true,
  onAddItem,
  onAddCategory,
  onImportCsv,
  onExportCsv,
  onEnterSelectionMode,
  onExitSelectionMode,
  selectionMode = false,
  onDeleteAll,
  onBackfillPlaceholders,
  itemsMissingImages = 0,
}) {
  const [moreOpen, setMoreOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!moreOpen) return undefined;
    function handlePointer(event) {
      if (!menuRef.current?.contains(event.target)) setMoreOpen(false);
    }
    document.addEventListener("mousedown", handlePointer);
    document.addEventListener("touchstart", handlePointer);
    return () => {
      document.removeEventListener("mousedown", handlePointer);
      document.removeEventListener("touchstart", handlePointer);
    };
  }, [moreOpen]);

  function run(action) {
    setMoreOpen(false);
    action?.();
  }

  return (
    <div className="rounded-2xl border border-zinc-200/70 bg-white p-3 shadow-soft sm:p-4">
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-600">
          <span className="rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-1 font-semibold text-zinc-700">
            {t("items.toolbar.statsCategories", { count: stats.categories })}
          </span>
          <span className="rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-1 font-semibold text-zinc-700">
            {t("items.toolbar.statsItems", { count: stats.items })}
          </span>
          {stats.unavailable > 0 ? (
            <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 font-semibold text-amber-800">
              {t("items.toolbar.statsUnavailable", { count: stats.unavailable })}
            </span>
          ) : null}
          {stats.onSale > 0 ? (
            <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 font-semibold text-emerald-800">
              {t("items.toolbar.statsOnSale", { count: stats.onSale })}
            </span>
          ) : null}
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative min-w-0 flex-1">
            <svg
              viewBox="0 0 24 24"
              className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400"
              fill="none"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
              <path d="M20 20l-3.5-3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder={t("items.toolbar.searchPlaceholder")}
              disabled={disabled}
              className="h-11 w-full rounded-xl border border-zinc-200 bg-white ps-10 pe-3 text-sm text-zinc-900 outline-none transition focus:border-zinc-400 focus:ring-2 focus:ring-zinc-900/10 disabled:opacity-60"
            />
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <Button type="button" onClick={onAddItem} disabled={disabled || !canAddItem} className="min-h-11 flex-1 sm:flex-none">
              {t("items.addBtn")}
            </Button>
            <Button
              type="button"
              variant="secondary"
              className={cn("min-h-11", selectionMode && "border-indigo-200 bg-indigo-50 text-indigo-800 hover:bg-indigo-100")}
              disabled={disabled || stats.items === 0}
              onClick={selectionMode ? onExitSelectionMode : onEnterSelectionMode}
            >
              {selectionMode ? t("items.bulk.clearSelection") : t("items.bulk.select")}
            </Button>
            <div className="relative" ref={menuRef}>
              <Button
                type="button"
                variant="secondary"
                className="min-h-11 min-w-11 px-3"
                disabled={disabled}
                aria-expanded={moreOpen}
                aria-haspopup="menu"
                onClick={() => setMoreOpen((open) => !open)}
              >
                <span className="sr-only">{t("items.toolbar.more")}</span>
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true">
                  <circle cx="5" cy="12" r="1.8" />
                  <circle cx="12" cy="12" r="1.8" />
                  <circle cx="19" cy="12" r="1.8" />
                </svg>
              </Button>
              {moreOpen ? (
                <div className="absolute end-0 z-30 mt-2 w-[min(18rem,calc(100vw-2rem))] rounded-2xl border border-zinc-200/80 bg-white p-1.5 shadow-lg">
                  <div className="px-2 py-1.5 text-[11px] font-semibold uppercase tracking-wide text-zinc-500">
                    {t("items.toolbar.moreImport")}
                  </div>
                  <MoreMenuItem onClick={() => run(onImportCsv)}>{t("items.import.cta")}</MoreMenuItem>
                  <MoreMenuItem onClick={() => run(onExportCsv)} disabled={stats.items === 0}>
                    {t("items.import.exportCsv")}
                  </MoreMenuItem>
                  {onBackfillPlaceholders ? (
                    <MoreMenuItem onClick={() => run(onBackfillPlaceholders)} disabled={itemsMissingImages === 0}>
                      {t("items.import.backfillPlaceholders")}
                      {itemsMissingImages > 0 ? (
                        <span className="ms-auto rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] font-bold text-zinc-600">
                          {itemsMissingImages}
                        </span>
                      ) : null}
                    </MoreMenuItem>
                  ) : null}
                  <div className="my-1 border-t border-zinc-100" />
                  <div className="px-2 py-1.5 text-[11px] font-semibold uppercase tracking-wide text-zinc-500">
                    {t("items.toolbar.moreManage")}
                  </div>
                  <MoreMenuItem onClick={() => run(onAddCategory)}>{t("cat.add")}</MoreMenuItem>
                  <div className="my-1 border-t border-zinc-100" />
                  <MoreMenuItem danger onClick={() => run(onDeleteAll)} disabled={stats.items === 0 && stats.categories === 0}>
                    {t("items.bulk.deleteAll")}
                  </MoreMenuItem>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
