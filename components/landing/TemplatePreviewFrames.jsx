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

/** Backwards-compat exports for any old imports referencing legacy names. */
export const TemplatePreviewStreetFood = TemplatePreviewFastFood;
export const TemplatePreviewCoffee = TemplatePreviewCafeModern;
export const TemplatePreviewSpace = TemplatePreviewFuturistic;
