"use client";

import { cn } from "../../ui/cn";

function HeroCard({ disabled, onClick, gradient, icon, title, description, badge, cta }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "group relative flex min-h-[8.5rem] w-full flex-col items-start gap-3 overflow-hidden rounded-2xl border border-zinc-200/70 p-5 text-start shadow-soft transition",
        "hover:border-zinc-300 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:border-zinc-200/70 disabled:hover:shadow-soft",
        gradient,
      )}
    >
      <div className="pointer-events-none absolute -end-6 -top-6 h-28 w-28 rounded-full bg-white/25 blur-2xl transition group-hover:bg-white/35" />
      <div className="relative flex w-full items-start justify-between gap-3">
        <div className="rounded-xl border border-white/60 bg-white/80 p-2.5 text-zinc-800 shadow-sm backdrop-blur-sm transition group-hover:bg-white">
          {icon}
        </div>
        {badge ? (
          <span className="rounded-full border border-white/70 bg-white/70 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-zinc-700 backdrop-blur-sm">
            {badge}
          </span>
        ) : null}
      </div>
      <div className="relative min-w-0">
        <div className="text-base font-semibold text-zinc-900">{title}</div>
        <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-zinc-600">{description}</p>
      </div>
      <span className="relative mt-auto inline-flex items-center gap-1 text-xs font-semibold text-zinc-800 transition group-hover:gap-2">
        {cta}
        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" aria-hidden="true">
          <path d="M9 6l6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    </button>
  );
}

export default function CatalogImportHeroes({ t, disabled = false, voiceBusy = false, onImportVoice, onImportPhoto }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <HeroCard
        disabled={disabled}
        onClick={onImportVoice}
        gradient="bg-gradient-to-br from-indigo-50 via-white to-violet-50"
        badge="AI"
        cta={t("common.continue")}
        title={t("items.voice.title")}
        description={t("items.voice.desc")}
        icon={
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" aria-hidden="true">
            <path d="M12 5a3 3 0 0 1 3 3v4a3 3 0 1 1-6 0V8a3 3 0 0 1 3-3Z" stroke="currentColor" strokeWidth="2" />
            <path d="M7 11v1a5 5 0 0 0 10 0v-1M12 17v2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        }
      />
      <HeroCard
        disabled={disabled || voiceBusy}
        onClick={onImportPhoto}
        gradient="bg-gradient-to-br from-rose-50 via-white to-orange-50"
        badge="AI"
        cta={t("common.continue")}
        title={t("items.voice.photo.label")}
        description={t("items.voice.photo.hint")}
        icon={
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" aria-hidden="true">
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2" stroke="currentColor" strokeWidth="2" />
            <circle cx="8.5" cy="8.5" r="1.5" fill="currentColor" />
            <path d="M21 15l-5-5L5 21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        }
      />
    </div>
  );
}
