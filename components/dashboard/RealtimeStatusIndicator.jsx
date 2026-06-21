"use client";

import { useRealtimeStore } from "../../store/realtimeStore";
import { useI18n } from "../../lib/i18n/useI18n";
import { cn } from "../ui/cn";

const STATUS_CLASS = {
  live: "bg-emerald-50 text-emerald-700 border-emerald-200",
  reconnecting: "bg-amber-50 text-amber-800 border-amber-200",
  fallback: "bg-red-50 text-red-700 border-red-200",
  connecting: "bg-zinc-100 text-zinc-700 border-zinc-200",
};

export default function RealtimeStatusIndicator() {
  const { t } = useI18n();
  const connectionState = useRealtimeStore((s) => s.connectionState);
  const labelKey = `orders.live.${connectionState}`;
  const label = t(labelKey);
  const className = STATUS_CLASS[connectionState] || STATUS_CLASS.connecting;

  return (
    <span className={cn("inline-flex items-center gap-2 rounded-md border px-2.5 py-1 text-xs font-medium", className)}>
      <span
        className={cn(
          "h-2 w-2 rounded-full",
          connectionState === "live" ? "bg-emerald-500" : connectionState === "fallback" ? "bg-red-500" : "bg-amber-500",
        )}
        aria-hidden="true"
      />
      <span>{label === labelKey ? connectionState : label}</span>
    </span>
  );
}
