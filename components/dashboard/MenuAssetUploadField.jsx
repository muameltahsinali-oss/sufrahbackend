"use client";

import { Button } from "../ui/Button";
import { cn } from "../ui/cn";

/**
 * Shared file-picker UI for menu logo/cover (used in DesignTab and create wizard).
 * Parent owns upload logic or deferred file handling.
 */
export default function MenuAssetUploadField({
  id,
  label,
  hint,
  busy,
  disabled,
  onPick,
  hasValue,
  onClear,
  isAr,
  className,
  readyMessage,
  emptyMessage,
}) {
  const whenReady = readyMessage ?? (isAr ? "تم اختيار صورة." : "Image selected.");
  const whenEmpty = emptyMessage ?? (isAr ? "ماكو صورة بعد." : "No image yet.");
  return (
    <div className={cn("space-y-3 rounded-xl border border-zinc-200 bg-zinc-50 p-3", className)}>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="text-sm font-semibold text-zinc-900">{label}</div>
          {hint ? <div className="mt-1 text-xs text-zinc-600">{hint}</div> : null}
        </div>
        <Button type="button" variant="ghost" onClick={onClear} disabled={!hasValue || disabled || busy}>
          {isAr ? "مسح" : "Clear"}
        </Button>
      </div>
      <label
        htmlFor={id}
        className={cn(
          "inline-flex min-h-11 w-full cursor-pointer items-center justify-center rounded-xl border px-4 py-2 text-center text-sm font-medium transition sm:inline-flex sm:w-auto",
          disabled || busy ? "cursor-not-allowed opacity-60" : "border-zinc-300 bg-white text-zinc-800 hover:bg-zinc-100",
        )}
      >
        {busy ? (isAr ? "جارٍ الرفع..." : "Uploading...") : isAr ? "اختيار صورة" : "Choose image"}
      </label>
      <input id={id} type="file" accept="image/*" onChange={onPick} disabled={disabled || busy} className="hidden" />
      <div className="text-xs text-zinc-500">{hasValue ? whenReady : whenEmpty}</div>
    </div>
  );
}
