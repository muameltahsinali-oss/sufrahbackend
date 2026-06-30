"use client";

import { Minus, Plus } from "lucide-react";
import { resolveAssetUrl } from "../../lib/api/assetUrl";
import { initials } from "../../templates/_shared/utils/initials";

function formatModifiers(line) {
  const parts = [];
  if (line.optionSelections?.length > 0) {
    parts.push(line.optionSelections.map((o) => o.name).join("، "));
  }
  if (line.preferenceSelections?.length > 0) {
    parts.push(
      line.preferenceSelections
        .map((p) => {
          const v = Array.isArray(p.values) ? p.values.join("، ") : p.text;
          return v ? `${p.groupName}: ${v}` : "";
        })
        .filter(Boolean)
        .join(" | "),
    );
  }
  return parts.filter(Boolean).join(" · ");
}

function QtyControls({ quantity, onDecrement, onIncrement, variant, theme }) {
  if (variant === "checkout") {
    return (
      <div
        className="flex items-center gap-3 rounded-xl px-2 py-1"
        style={{ backgroundColor: theme.surfaceMuted, border: `1px solid ${theme.border}` }}
      >
        <button type="button" onClick={onDecrement} style={{ color: theme.textMuted }} aria-label="-">
          −
        </button>
        <span className="min-w-[12px] text-center text-xs font-bold" style={{ color: theme.text }}>
          {quantity}
        </span>
        <button type="button" onClick={onIncrement} style={{ color: theme.primary }} aria-label="+">
          +
        </button>
      </div>
    );
  }

  return (
    <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-1.5 py-1">
      <button
        type="button"
        onClick={onDecrement}
        className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-slate-700 shadow-sm transition hover:text-red-500"
        aria-label="-"
      >
        <Minus className="h-3.5 w-3.5" />
      </button>
      <span className="min-w-[1rem] text-center text-xs font-bold text-slate-900">{quantity}</span>
      <button
        type="button"
        onClick={onIncrement}
        className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-slate-700 shadow-sm transition hover:text-brand"
        aria-label="+"
      >
        <Plus className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

function LineThumb({ image, name, variant, theme }) {
  const thumb = resolveAssetUrl(image);
  if (variant === "checkout") {
    return (
      <div
        className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl"
        style={{ backgroundColor: theme.surfaceMuted, border: `1px solid ${theme.border}` }}
      >
        {thumb ? (
          <img src={thumb} alt="" className="h-full w-full object-cover" />
        ) : (
          <span className="text-xl">🍽️</span>
        )}
      </div>
    );
  }

  return (
    <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-slate-100 ring-1 ring-slate-100">
      {thumb ? (
        <img src={thumb} alt="" className="h-full w-full object-cover" />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-brand/5 text-[10px] font-bold text-brand">
          {initials(name || "")}
        </div>
      )}
    </div>
  );
}

/**
 * Shared cart line list for mall, checkout modal, and template cart tabs.
 */
export default function CartLineList({
  lines = [],
  onSetQty,
  formatMoney,
  variant = "mall",
  theme,
  className = "",
}) {
  if (!lines.length) return null;

  return (
    <div className={`space-y-4 ${className}`}>
      {lines.map((line) => {
        const modifiers = formatModifiers(line);
        const showLineTotal = variant === "mall";
        const priceLabel = showLineTotal
          ? formatMoney?.(line.lineTotal)
          : formatMoney?.(line.unitPrice);

        return (
          <div
            key={line.id || line.key}
            className={variant === "checkout" ? "flex gap-3" : "flex items-center gap-3"}
          >
            <LineThumb image={line.item?.image} name={line.item?.name} variant={variant} theme={theme} />

            <div className={variant === "checkout" ? "flex flex-1 flex-col justify-between py-0.5" : "min-w-0 flex-1"}>
              <div className={showLineTotal ? "flex items-start justify-between gap-2" : ""}>
                <h4
                  className={
                    variant === "checkout"
                      ? "line-clamp-2 text-sm font-bold"
                      : "line-clamp-2 text-sm font-bold leading-tight text-slate-900"
                  }
                  style={variant === "checkout" ? { color: theme?.text } : undefined}
                >
                  {line.item?.name}
                </h4>
                {showLineTotal ? (
                  <span className="shrink-0 whitespace-nowrap text-sm font-extrabold text-slate-900">
                    {priceLabel}
                  </span>
                ) : null}
              </div>

              {modifiers ? (
                <p
                  className={
                    variant === "checkout"
                      ? "mt-0.5 text-[10px] font-semibold leading-relaxed"
                      : "mt-0.5 text-[10px] font-semibold leading-relaxed text-slate-500"
                  }
                  style={variant === "checkout" ? { color: theme?.textMuted } : undefined}
                >
                  {modifiers}
                </p>
              ) : null}

              <div className={variant === "checkout" ? "mt-2 flex items-center justify-between gap-2" : "mt-2"}>
                {variant === "checkout" ? (
                  <span className="text-xs font-black" style={{ color: theme?.primary }}>
                    {priceLabel}
                  </span>
                ) : null}
                <QtyControls
                  quantity={line.quantity}
                  onDecrement={() => onSetQty?.(line.id, line.quantity - 1)}
                  onIncrement={() => onSetQty?.(line.id, line.quantity + 1)}
                  variant={variant}
                  theme={theme}
                />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
