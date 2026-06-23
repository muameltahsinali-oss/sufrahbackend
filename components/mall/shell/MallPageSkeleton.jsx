"use client";

import MallPageShell from "./MallPageShell";

export default function MallPageSkeleton({ variant = "grid" }) {
  return (
    <MallPageShell withTheme={false} className="animate-pulse">
      <div className="h-52 bg-slate-200" />
      <div className="mx-auto max-w-lg space-y-4 px-4 pt-5">
        <div className="h-28 rounded-2xl bg-white shadow" />
        <div className="h-12 rounded-xl bg-white" />
        <div className="h-10 rounded-xl bg-white" />
        {variant === "grid" ? (
          <div className="grid grid-cols-2 gap-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-44 rounded-2xl bg-white" />
            ))}
          </div>
        ) : (
          <div className="space-y-2">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-20 rounded-2xl bg-white" />
            ))}
          </div>
        )}
      </div>
    </MallPageShell>
  );
}
