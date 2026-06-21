"use client";

import { Button } from "../../ui/Button";
import { cn } from "../../ui/cn";

function Pill({ active, disabled, onClick, children, className }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "inline-flex min-h-9 items-center rounded-lg px-2.5 text-xs font-semibold transition",
        active
          ? "bg-zinc-900 text-white shadow-sm"
          : "bg-white text-zinc-600 ring-1 ring-zinc-200 hover:text-zinc-900 hover:ring-zinc-300",
        disabled && "cursor-not-allowed opacity-45",
        className,
      )}
    >
      {children}
    </button>
  );
}

function Divider() {
  return <div className="hidden h-8 w-px shrink-0 bg-zinc-200 sm:block" aria-hidden="true" />;
}

export default function BulkDiscountPanel({
  t,
  disabled = false,
  busy = false,
  categories = [],
  selectionMode = false,
  onEnterSelectionMode,
  onExitSelectionMode,
  discountScope,
  onScopeChange,
  discountMode,
  onModeChange,
  discountValue,
  onValueChange,
  discountCategoryId,
  onCategoryChange,
  selectedCount = 0,
  onApply,
  onClear,
}) {
  const canApply = !busy && discountValue && Number(discountValue) > 0;
  const selectedScopeDisabled = selectedCount === 0;

  return (
    <div
      className={cn(
        "border-y border-zinc-100 px-4 py-3 sm:px-5",
        selectionMode ? "bg-indigo-50/40" : "bg-zinc-50/60",
      )}
    >
      <div className="flex flex-col gap-2.5">
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <Pill
            active={selectionMode}
            disabled={disabled || busy}
            onClick={selectionMode ? onExitSelectionMode : onEnterSelectionMode}
            className={selectionMode ? "bg-indigo-600 ring-0 hover:bg-indigo-700" : undefined}
          >
            {selectionMode ? t("items.bulk.clearSelection") : t("items.bulk.select")}
          </Pill>

          {selectionMode && selectedCount > 0 ? (
            <span className="text-xs font-medium text-indigo-700">
              {t("items.bulk.selectedCount", { count: selectedCount })}
            </span>
          ) : null}

          <Divider />

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-zinc-400">
              {t("items.bulk.discountScope")}
            </span>
            <Pill active={discountScope === "all"} disabled={disabled || busy} onClick={() => onScopeChange("all")}>
              {t("items.bulk.discountScopeAll")}
            </Pill>
            <Pill
              active={discountScope === "selected"}
              disabled={disabled || busy || selectedScopeDisabled}
              onClick={() => onScopeChange("selected")}
            >
              {t("items.bulk.discountScopeSelected")}
              {selectedCount > 0 ? ` (${selectedCount})` : ""}
            </Pill>
            <Pill
              active={discountScope === "category"}
              disabled={disabled || busy || categories.length === 0}
              onClick={() => onScopeChange("category")}
            >
              {t("items.bulk.discountScopeCategory")}
            </Pill>
          </div>

          <Divider />

          <div className="flex flex-wrap items-center gap-1.5">
            <Pill active={discountMode === "percent"} disabled={disabled || busy} onClick={() => onModeChange("percent")}>
              %
            </Pill>
            <Pill active={discountMode === "fixed"} disabled={disabled || busy} onClick={() => onModeChange("fixed")}>
              {t("items.bulk.discountFixed")}
            </Pill>
            <input
              type="text"
              inputMode="decimal"
              value={discountValue}
              onChange={(event) => onValueChange(event.target.value)}
              disabled={disabled || busy}
              placeholder={discountMode === "percent" ? "10" : "1000"}
              aria-label={t("items.bulk.discountValue")}
              className="h-9 w-[5.5rem] rounded-lg border border-zinc-200 bg-white px-2.5 text-sm text-zinc-900 outline-none transition focus:border-zinc-400 focus:ring-2 focus:ring-zinc-900/10 disabled:opacity-60"
            />
            <Button type="button" size="sm" onClick={onApply} loading={busy} disabled={disabled || !canApply}>
              {t("items.bulk.discountSubmit")}
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={onClear} disabled={disabled || busy}>
              {t("items.bulk.clearDiscount")}
            </Button>
          </div>
        </div>

        {discountScope === "category" && categories.length > 0 ? (
          <div className="flex flex-wrap items-center gap-1.5 border-t border-zinc-100/80 pt-2.5">
            <span className="text-[11px] font-semibold text-zinc-400">{t("items.label.category")}</span>
            {categories.map((category) => (
              <Pill
                key={category.id}
                active={String(discountCategoryId) === String(category.id)}
                disabled={disabled || busy}
                onClick={() => onCategoryChange(category.id)}
                className="max-w-[10rem] truncate"
              >
                {category.name}
              </Pill>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}
