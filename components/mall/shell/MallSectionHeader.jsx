"use client";

export default function MallSectionHeader({ title, meta, action }) {
  return (
    <div className="mb-3 flex items-center justify-between gap-2">
      <h2 className="text-base font-extrabold text-slate-900">{title}</h2>
      {action || (meta ? <span className="text-[11px] font-medium text-slate-500">{meta}</span> : null)}
    </div>
  );
}
