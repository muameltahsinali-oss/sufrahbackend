"use client";

import { useRealtimeStore } from "../../store/realtimeStore";

const STATUS_MAP = {
  live: {
    dot: "🟢",
    label: "Live",
    className: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  reconnecting: {
    dot: "🟡",
    label: "Reconnecting",
    className: "bg-amber-50 text-amber-800 border-amber-200",
  },
  fallback: {
    dot: "🔴",
    label: "Fallback",
    className: "bg-red-50 text-red-700 border-red-200",
  },
  connecting: {
    dot: "🟡",
    label: "Connecting",
    className: "bg-zinc-100 text-zinc-700 border-zinc-200",
  },
};

export default function RealtimeStatusIndicator() {
  const connectionState = useRealtimeStore((s) => s.connectionState);
  const config = STATUS_MAP[connectionState] || STATUS_MAP.connecting;

  return (
    <span className={`inline-flex items-center gap-2 rounded-md border px-2.5 py-1 text-xs font-medium ${config.className}`}>
      <span aria-hidden="true">{config.dot}</span>
      <span>{config.label}</span>
    </span>
  );
}

