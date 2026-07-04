"use client";

import { cn } from "../ui/cn";

/** Distinct mini "screens" — each template has its own layout, palette, and vibe (not generic gradients). */

export function TemplatePreviewFastFood({ className }) {
  return (
    <div
      className={cn(
        "relative flex h-full min-h-[200px] flex-col overflow-hidden rounded-[inherit] bg-gradient-to-b from-[#2a1810] via-[#1a0f0a] to-[#120a06] p-3 sm:p-3.5",
        className,
      )}
    >
      <div className="pointer-events-none absolute -right-8 top-0 h-28 w-28 rounded-full bg-orange-500/25 blur-2xl" />
      <div className="pointer-events-none absolute bottom-0 left-0 h-20 w-32 bg-gradient-to-tr from-amber-600/15 to-transparent" />
      <div className="relative flex items-start justify-between gap-2">
        <div>
          <p className="text-[9px] font-black uppercase tracking-[0.2em] text-amber-400/95">Fast Food</p>
          <p className="mt-0.5 text-[12px] font-bold leading-tight text-white">Bites & Combos</p>
        </div>
        <span className="shrink-0 rounded-md bg-orange-500 px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-wide text-zinc-950">
          Hot
        </span>
      </div>
      <div className="mt-2 flex flex-wrap gap-1">
        {["Spicy", "Combo", "Vegan"].map((tag) => (
          <span
            key={tag}
            className="rounded-full border border-white/10 bg-black/25 px-2 py-0.5 text-[8px] font-medium text-amber-100/85"
          >
            {tag}
          </span>
        ))}
      </div>
      <div className="mt-3 grid flex-1 grid-cols-2 gap-2">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className={cn(
              "rounded-lg border border-white/[0.08] bg-black/35 p-1.5",
              i === 1 && "-translate-y-0.5 rotate-[0.5deg]",
              i === 2 && "translate-y-0.5 -rotate-[0.5deg]",
            )}
          >
            <div
              className={cn(
                "aspect-[5/4] rounded-md bg-gradient-to-br from-amber-700/50 to-zinc-900",
                i % 2 === 0 ? "from-orange-600/45" : "from-amber-800/40",
              )}
            />
            <div className="mt-1.5 h-1 w-[55%] rounded-full bg-white/18" />
            <div className="mt-1 flex items-center justify-between gap-1">
              <div className="h-1.5 w-8 rounded bg-orange-400/90" />
              <div className="text-[7px] font-semibold tabular-nums text-amber-200/90">12k</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function TemplatePreviewCafeModern({ className }) {
  return (
    <div
      className={cn(
        "relative flex h-full min-h-[200px] flex-col overflow-hidden rounded-[inherit] bg-gradient-to-b from-[#3d3429] via-[#2c241c] to-[#1f1914] p-3 sm:p-3.5",
        className,
      )}
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_90%_60%_at_50%_-20%,rgba(214,180,140,0.12),transparent)]" />
      <div className="relative border-b border-amber-900/40 pb-2.5 text-center">
        <p className="font-serif text-[13px] italic text-[#e8dcc8]">Roast & Co.</p>
        <p className="mt-0.5 text-[8px] uppercase tracking-[0.35em] text-amber-600/80">Est. 2019</p>
      </div>
      <div className="relative mt-3 flex flex-1 flex-col gap-2.5">
        {[
          { w: "72%", price: "4.5" },
          { w: "58%", price: "5.0" },
          { w: "65%", price: "6.5" },
        ].map((row, i) => (
          <div
            key={i}
            className={cn(
              "flex items-center gap-2 border-s-2 border-amber-700/50 ps-2.5",
              i === 1 && "ms-1 border-amber-600/40",
            )}
          >
            <div className="h-9 w-9 shrink-0 rounded-full bg-gradient-to-br from-amber-800/60 to-stone-900 ring-1 ring-amber-900/50" />
            <div className="min-w-0 flex-1">
              <div className="h-1.5 rounded-full bg-[#c4a574]/35" style={{ width: row.w }} />
              <div className="mt-1 h-1 w-16 rounded-full bg-stone-600/50" />
            </div>
            <span className="shrink-0 text-[9px] font-medium tabular-nums text-[#d4b896]">{row.price}</span>
          </div>
        ))}
      </div>
      <div className="relative mt-2 flex justify-center">
        <div className="h-1 w-12 rounded-full bg-amber-900/60" />
      </div>
    </div>
  );
}

export function TemplatePreviewFuturistic({ className }) {
  return (
    <div
      className={cn(
        "relative flex h-full min-h-[200px] flex-col overflow-hidden rounded-[inherit] bg-[#060a12] p-3 font-mono sm:p-3.5",
        className,
      )}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage: `
            linear-gradient(rgba(34,211,238,0.07) 1px, transparent 1px),
            linear-gradient(90deg, rgba(34,211,238,0.07) 1px, transparent 1px)
          `,
          backgroundSize: "14px 14px",
        }}
      />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_0%,rgba(139,92,246,0.15),transparent_65%)]" />
      <div className="relative flex items-center justify-between text-[8px] uppercase tracking-[0.2em] text-cyan-400/90">
        <span className="text-violet-400/80">◈ Sector 04</span>
        <span className="tabular-nums text-cyan-300/70">SYS.OK</span>
      </div>
      <div className="relative mt-3 space-y-2 border border-cyan-500/25 bg-black/40 p-2 ring-1 ring-inset ring-violet-500/15">
        <div className="flex items-center gap-2">
          <div className="h-1.5 w-1.5 rounded-full bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.55)]" />
          <div className="h-1.5 flex-1 rounded-full bg-gradient-to-r from-cyan-500/50 to-transparent" />
        </div>
        <p className="text-[9px] leading-relaxed text-zinc-400">
          <span className="text-cyan-300/90">MENU</span>
          <span className="text-zinc-600"> · </span>
          <span className="text-violet-300/80">orbit</span>
        </p>
        <div className="grid grid-cols-3 gap-1.5 pt-1">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className={cn(
                "rounded border border-white/10 bg-violet-950/50 p-1.5",
                i === 1 && "border-cyan-500/30 shadow-[0_0_12px_-2px_rgba(34,211,238,0.35)]",
              )}
            >
              <div className="mx-auto aspect-square w-full max-w-[2.25rem] rounded-sm bg-gradient-to-br from-violet-600/40 to-cyan-600/20" />
              <div className="mt-1 h-0.5 w-full rounded bg-zinc-600/60" />
            </div>
          ))}
        </div>
      </div>
      <div className="relative mt-auto flex justify-between pt-2 text-[7px] text-zinc-600">
        <span className="tracking-widest">└ scan ─┘</span>
        <span className="text-cyan-600/50">v2.4</span>
      </div>
    </div>
  );
}

export function TemplatePreviewClayReveal({ className }) {
  return (
    <div
      className={cn(
        "relative flex h-full min-h-[200px] flex-col overflow-hidden rounded-[inherit] bg-gradient-to-b from-[#1f1838] via-[#19142f] to-[#120f24] p-3 sm:p-3.5",
        className,
      )}
    >
      <div className="pointer-events-none absolute -top-10 start-1/2 h-28 w-28 -translate-x-1/2 rounded-full bg-violet-400/30 blur-2xl" />
      <div className="relative flex items-center justify-between">
        <div className="text-[8px] font-semibold uppercase tracking-[0.18em] text-violet-200/90">Reveal</div>
        <span className="rounded-full bg-emerald-300/90 px-2 py-0.5 text-[8px] font-bold text-zinc-900">Growth</span>
      </div>
      <div className="relative mt-3 rounded-xl border border-white/10 bg-white/[0.04] p-2.5">
        <div className="mx-auto aspect-[3/2] w-full max-w-[7.8rem] rounded-lg bg-gradient-to-br from-violet-500/60 via-fuchsia-500/40 to-emerald-400/35 shadow-[0_10px_30px_-14px_rgba(34,197,94,0.55)]" />
        <div className="mt-2 h-1.5 w-[68%] rounded-full bg-violet-200/25" />
        <div className="mt-1 h-1 w-20 rounded-full bg-white/15" />
      </div>
      <div className="mt-2 grid flex-1 grid-cols-3 gap-1.5">
        {[0, 1, 2].map((idx) => (
          <div key={idx} className="rounded-md border border-white/10 bg-black/20 p-1.5">
            <div className="aspect-square rounded bg-gradient-to-br from-violet-700/40 to-zinc-900/70" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function TemplatePreviewDishEditorial({ className }) {
  return (
    <div
      className={cn(
        "relative flex h-full min-h-[200px] flex-col overflow-hidden rounded-[inherit] border border-zinc-200 bg-white p-3 sm:p-3.5",
        className,
      )}
    >
      <div className="pointer-events-none absolute inset-0 top-0 h-[42%] bg-gradient-to-t from-black/80 via-black/55 to-black/30" />
      <div className="relative border-b border-zinc-200 pb-2">
        <p className="text-[9px] font-semibold uppercase tracking-[0.28em] text-zinc-500">Editorial</p>
        <p className="mt-0.5 font-serif text-[13px] text-zinc-950">Chef Selection</p>
      </div>
      <div className="relative mt-3 space-y-2.5">
        {[0, 1, 2].map((idx) => (
          <div key={idx} className="flex items-center gap-2 border-b border-zinc-200 pb-2">
            <div className="h-11 w-14 rounded-[2px] bg-gradient-to-br from-zinc-300/90 to-zinc-100" />
            <div className="flex-1">
              <div className={cn("h-1.5 rounded-[2px] bg-zinc-900/90", idx === 1 ? "w-[62%]" : "w-[74%]")} />
              <div className="mt-1 h-1 w-14 rounded-[2px] bg-zinc-400/60" />
            </div>
            <div className="text-[8px] font-medium tabular-nums text-zinc-500">IQD</div>
          </div>
        ))}
      </div>
      <div className="relative mt-auto border-t border-zinc-200 pt-1.5">
        <div className="grid grid-cols-4 gap-1 text-[7px] font-semibold uppercase tracking-[0.08em] text-zinc-500">
          {["Home", "Search", "Cart", "Restaurant"].map((label, idx) => (
            <div key={label} className={cn("grid place-items-center gap-0.5 py-1", idx === 0 ? "text-zinc-900" : "")}>
              <span className={cn("h-2 w-2 rounded-full border", idx === 0 ? "border-zinc-900 bg-zinc-900" : "border-zinc-500")} />
              <span>{label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function TemplatePreviewBakery({ className }) {
  return (
    <div
      className={cn(
        "relative flex h-full min-h-[200px] flex-col overflow-hidden rounded-[inherit] bg-gradient-to-b from-[#fff8ef] via-[#fff6e8] to-[#fef2df] p-3 sm:p-3.5",
        className,
      )}
    >
      <div className="pointer-events-none absolute -end-10 top-0 h-24 w-24 rounded-full bg-amber-200/60 blur-2xl" />
      <div className="relative flex items-center justify-between">
        <p className="text-[11px] font-semibold text-amber-900">Bakery</p>
        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[8px] font-semibold text-amber-900">Fresh</span>
      </div>
      <div className="mt-3 grid flex-1 grid-cols-2 gap-2">
        {[0, 1, 2, 3].map((idx) => (
          <div key={idx} className="rounded-lg border border-amber-200/70 bg-white/70 p-1.5">
            <div
              className={cn(
                "aspect-[4/3] rounded-md bg-gradient-to-br from-amber-300/80 to-orange-200/80",
                idx % 2 === 0 ? "from-amber-300/80" : "from-rose-200/80",
              )}
            />
            <div className="mt-1.5 h-1 w-10 rounded-full bg-amber-300/70" />
          </div>
        ))}
      </div>
      <div className="mt-2 h-1.5 w-20 rounded-full bg-amber-300/75" />
    </div>
  );
}

export function TemplatePreviewLuxuryElite({ className }) {
  return (
    <div
      className={cn(
        "relative flex h-full min-h-[200px] flex-col overflow-hidden rounded-[inherit] bg-gradient-to-b from-[#0f0f10] via-[#121214] to-[#070708] p-3 sm:p-3.5",
        className,
      )}
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_45%_at_50%_0%,rgba(212,175,55,0.2),transparent)]" />
      <div className="relative flex items-center justify-between text-[8px] uppercase tracking-[0.2em] text-amber-200/80">
        <span>Elite</span>
        <span>Signature</span>
      </div>
      <div className="relative mt-3 rounded-xl border border-amber-300/25 bg-black/35 p-2.5">
        <div className="aspect-[16/9] rounded-lg bg-gradient-to-br from-amber-300/35 via-amber-500/20 to-zinc-900/80" />
        <div className="mt-2 h-1.5 w-[56%] rounded-full bg-amber-200/45" />
        <div className="mt-1 h-1 w-16 rounded-full bg-zinc-500/60" />
      </div>
      <div className="mt-2 grid flex-1 grid-cols-2 gap-2">
        {[0, 1].map((idx) => (
          <div key={idx} className="rounded-lg border border-white/10 bg-white/[0.03] p-2">
            <div className="h-1.5 w-10 rounded-full bg-amber-200/40" />
            <div className="mt-1 h-1 w-14 rounded-full bg-zinc-600/70" />
          </div>
        ))}
      </div>
    </div>
  );
}

/** Backwards-compat exports for any old imports referencing legacy names. */
export const TemplatePreviewStreetFood = TemplatePreviewFastFood;
export const TemplatePreviewCoffee = TemplatePreviewCafeModern;
export const TemplatePreviewSpace = TemplatePreviewFuturistic;

export function TemplatePreviewSocialStory({ className }) {
  return (
    <div
      className={cn(
        "relative flex h-full min-h-[200px] flex-col overflow-hidden rounded-[inherit] bg-black p-3 sm:p-3.5",
        className,
      )}
    >
      <div className="flex gap-1">
        {[0, 1, 2, 3].map((idx) => (
          <div key={idx} className="h-0.5 flex-1 overflow-hidden rounded-full bg-white/20">
            <div className={cn("h-full rounded-full bg-white", idx === 0 ? "w-2/3" : idx < 2 ? "w-full" : "w-0")} />
          </div>
        ))}
      </div>
      <div className="relative mt-3 flex flex-1 flex-col justify-end rounded-xl bg-gradient-to-t from-black via-zinc-900/80 to-violet-900/40 p-3">
        <div className="pointer-events-none absolute inset-0 rounded-xl bg-[radial-gradient(circle_at_70%_20%,rgba(139,92,246,0.35),transparent_55%)]" />
        <span className="relative text-[9px] font-semibold uppercase tracking-[0.2em] text-white/60">Story</span>
        <p className="relative mt-1 text-[15px] font-bold leading-tight text-white">Swipe to discover</p>
        <div className="relative mt-3 flex items-center gap-2">
          <div className="h-8 w-8 rounded-full bg-white/15" />
          <div className="h-1.5 flex-1 rounded-full bg-white/20" />
          <div className="rounded-full bg-white px-2.5 py-1 text-[8px] font-bold text-zinc-900">Add</div>
        </div>
      </div>
    </div>
  );
}

export function TemplatePreviewBentoCafe({ className }) {
  return (
    <div
      className={cn(
        "relative flex h-full min-h-[200px] flex-col overflow-hidden rounded-[inherit] bg-[#fff8ef] p-3 sm:p-3.5",
        className,
      )}
    >
      <div className="pointer-events-none absolute -end-8 top-0 h-20 w-20 rounded-full bg-amber-200/50 blur-2xl" />
      <p className="relative font-serif text-[12px] font-semibold text-amber-950">Bento Café</p>
      <div className="relative mt-2 grid flex-1 auto-rows-[52px] grid-cols-2 gap-1.5">
        <div className="col-span-2 row-span-2 rounded-xl bg-gradient-to-br from-amber-300/80 to-orange-200/70 p-2">
          <div className="mt-auto flex h-full flex-col justify-end">
            <div className="h-1.5 w-16 rounded-full bg-white/50" />
          </div>
        </div>
        <div className="rounded-lg bg-gradient-to-br from-rose-200/80 to-amber-100/80" />
        <div className="rounded-lg bg-gradient-to-br from-amber-200/70 to-orange-100/80" />
        <div className="col-span-2 rounded-lg bg-gradient-to-r from-amber-100/90 to-rose-100/80" />
      </div>
    </div>
  );
}
