"use client";

import { cn } from "../ui/cn";

/**
 * @param {{ title: string, subtitle?: string, actions?: React.ReactNode, className?: string }} props
 */
export default function MallPageHeader({ title, subtitle, actions, className }) {
  return (
    <div className={cn("flex flex-wrap items-start justify-between gap-4", className)}>
      <div className="min-w-0">
        <h1 className="text-2xl font-bold text-ink">{title}</h1>
        {subtitle ? <p className="mt-1 text-sm text-graphite">{subtitle}</p> : null}
      </div>
      {actions ? <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}
