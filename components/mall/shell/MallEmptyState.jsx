"use client";

export default function MallEmptyState({ message, actionLabel, onAction }) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-200 bg-white py-12 text-center">
      <p className="text-sm font-bold text-slate-600">{message}</p>
      {actionLabel && onAction ? (
        <button type="button" onClick={onAction} className="mt-4 text-sm font-bold text-brand">
          {actionLabel}
        </button>
      ) : null}
    </div>
  );
}
