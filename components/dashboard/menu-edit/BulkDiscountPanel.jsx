"use client";

import { Button } from "../../ui/Button";
import { cn } from "../../ui/cn";

function SegmentButton({ active, disabled, onClick, children }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "min-h-10 rounded-lg px-3 py-2 text-xs font-semibold transition sm:text-sm",
        active ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-600 hover:text-zinc-900",
        disabled && "cursor-not-allowed opacity-50",
      )}
    >
      {children}
    </button>
  );
}

function SegmentGroup({ label, children }) {
  return (
    <div className="min-w-0 space-y-1.5">
      <div className="text-xs font-semibold text-zinc-600">{label}</div>
      <div className="inline-flex max-w-full flex-wrap gap-1 rounded-xl border border-zinc-200 bg-zinc-100/80 p-0.5" role="group">
        {children}
      </div>
    </div>
  );
}

export default function BulkDiscountPanel({
  t,
  disabled = false,
  busy = false,
  categories = [],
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
    <div className="rounded-2xl border border-zinc-200/70 bg-white p-3 shadow-soft sm:p-4">
      <div className="mb-3 text-sm font-semibold text-zinc-900">{t("items.bulk.discountTitle")}</div>

      <div className="flex flex-col gap-3">
        <SegmentGroup label={t("items.bulk.discountScope")}>
          <SegmentButton
            active={discountScope === "all"}
            disabled={disabled || busy}
            onClick={() => onScopeChange("all")}
          >
            {t("items.bulk.discountScopeAll")}
          </SegmentButton>
          <SegmentButton
            active={discountScope === "selected"}
            disabled={disabled || busy || selectedScopeDisabled}
            onClick={() => onScopeChange("selected")}
          >
            {t("items.bulk.discountScopeSelected")} ({selectedCount})
          </SegmentButton>
          <SegmentButton
            active={discountScope === "category"}
            disabled={disabled || busy || categories.length === 0}
            onClick={() => onScopeChange("category")}
          >
            {t("items.bulk.discountScopeCategory")}
          </SegmentButton>
        </SegmentGroup>

        {discountScope === "category" && categories.length > 0 ? (
          <div className="min-w-0 space-y-1.5">
            <div className="text-xs font-semibold text-zinc-600">{t("items.label.category")}</div>
            <div className="flex flex-wrap gap-1.5">
              {categories.map((category) => (
                <button
                  key={category.id}
                  type="button"
                  disabled={disabled || busy}
                  onClick={() => onCategoryChange(category.id)}
                  aria-pressed={String(discountCategoryId) === String(category.id)}
                  className={cn(
                    "rounded-full border px-3 py-1.5 text-xs font-semibold transition",
                    String(discountCategoryId) === String(category.id)
                      ? "border-zinc-900 bg-zinc-900 text-white"
                      : "border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300 hover:bg-zinc-50",
                    (disabled || busy) && "cursor-not-allowed opacity-50",
                  )}
                >
                  {category.name}
                </button>
              ))}
            </div>
          </div>
        ) : null}

        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <SegmentGroup label={t("items.bulk.discountMode")}>
            <SegmentButton
              active={discountMode === "percent"}
              disabled={disabled || busy}
              onClick={() => onModeChange("percent")}
            >
              {t("items.bulk.discountPercent")}
            </SegmentButton>
            <SegmentButton
              active={discountMode === "fixed"}
              disabled={disabled || busy}
              onClick={() => onModeChange("fixed")}
            >
              {t("items.bulk.discountFixed")}
            </SegmentButton>
          </SegmentGroup>

          <div className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row sm:items-end sm:justify-end">
            <label className="min-w-0 flex-1 space-y-1.5 sm:max-w-[10rem]">
              <span className="text-xs font-semibold text-zinc-600">{t("items.bulk.discountValue")}</span>
              <input
                type="text"
                inputMode="decimal"
                value={discountValue}
                onChange={(event) => onValueChange(event.target.value)}
                disabled={disabled || busy}
                placeholder={discountMode === "percent" ? "10" : "1000"}
                className="h-11 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm text-zinc-900 outline-none transition focus:border-zinc-400 focus:ring-2 focus:ring-zinc-900/10 disabled:opacity-60"
              />
            </label>
            <div className="flex flex-wrap gap-2">
              <Button type="button" onClick={onApply} loading={busy} disabled={disabled || !canApply}>
                {t("items.bulk.discountSubmit")}
              </Button>
              <Button type="button" variant="secondary" onClick={onClear} disabled={disabled || busy}>
                {t("items.bulk.clearDiscount")}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
