"use client";

export default function ContextTip({ children }) {
  return (
    <div className="rounded-xl border border-sky-200 bg-sky-50 px-3 py-2 text-xs text-sky-900">
      {children}
    </div>
  );
}
