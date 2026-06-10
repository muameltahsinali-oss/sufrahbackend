"use client";

import { motion } from "framer-motion";
import { cn } from "../ui/cn";

function MicIcon({ className = "" }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <rect x="9" y="3" width="6" height="11" rx="3" stroke="currentColor" strokeWidth="1.8" />
      <path d="M6 11a6 6 0 1 0 12 0M12 18v3M8.5 21h7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function SparkIcon({ className = "" }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <path d="M12 2l1.4 4.6L18 8l-4.6 1.4L12 14l-1.4-4.6L6 8l4.6-1.4L12 2Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M19 13l.8 2.6L22.5 16l-2.7.8L19 19.5l-.8-2.7L15.5 16l2.7-.8L19 13Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
    </svg>
  );
}

function CameraIcon({ className = "" }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <path d="M4 8h3l2-2h6l2 2h3a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2Z" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="12" cy="14" r="3.5" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}

function VoiceOrb({ listening, busy }) {
  return (
    <div className="relative grid h-24 w-24 place-items-center">
      <motion.div
        className="absolute inset-0 rounded-full bg-violet-400/25"
        animate={listening ? { scale: [1, 1.35, 1], opacity: [0.35, 0.12, 0.35] } : { scale: 1, opacity: 0.2 }}
        transition={{ duration: listening ? 1.6 : 0.3, repeat: listening ? Infinity : 0, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute inset-2 rounded-full bg-indigo-400/20"
        animate={listening ? { scale: [1, 1.2, 1], opacity: [0.5, 0.2, 0.5] } : { scale: 1, opacity: 0.25 }}
        transition={{ duration: listening ? 1.2 : 0.3, repeat: listening ? Infinity : 0, ease: "easeInOut", delay: 0.15 }}
      />
      <motion.div
        className={cn(
          "relative grid h-16 w-16 place-items-center rounded-full ring-4 transition-shadow duration-300",
          busy
            ? "bg-gradient-to-br from-emerald-400 to-teal-500 shadow-[0_0_50px_rgba(16,185,129,0.45)] ring-emerald-300/50"
            : listening
              ? "bg-gradient-to-br from-violet-500 to-indigo-600 shadow-[0_0_60px_rgba(139,92,246,0.55)] ring-violet-300/60"
              : "bg-gradient-to-br from-violet-400 to-indigo-500 shadow-[0_0_40px_rgba(99,102,241,0.35)] ring-violet-200/70",
        )}
        animate={listening ? { scale: [1, 1.04, 1] } : { scale: 1 }}
        transition={{ duration: 1.4, repeat: listening ? Infinity : 0, ease: "easeInOut" }}
      >
        <MicIcon className={cn("h-7 w-7 text-white", listening ? "animate-pulse" : "")} />
      </motion.div>
    </div>
  );
}

function TextOrb({ busy }) {
  return (
    <div className="relative grid h-20 w-20 place-items-center">
      <div className="absolute inset-0 rounded-full bg-sky-400/15 blur-md" />
      <div
        className={cn(
          "relative grid h-14 w-14 place-items-center rounded-2xl ring-4 transition-shadow",
          busy
            ? "bg-gradient-to-br from-emerald-400 to-cyan-500 shadow-[0_0_40px_rgba(16,185,129,0.35)] ring-emerald-200/50"
            : "bg-gradient-to-br from-sky-400 to-indigo-500 shadow-[0_0_30px_rgba(56,189,248,0.3)] ring-sky-200/60",
        )}
      >
        <SparkIcon className="h-6 w-6 text-white" />
      </div>
    </div>
  );
}

function PhotoOrb({ busy }) {
  return (
    <div className="relative grid h-20 w-20 place-items-center">
      <div className="absolute inset-0 rounded-full bg-rose-400/15 blur-md" />
      <div
        className={cn(
          "relative grid h-14 w-14 place-items-center rounded-2xl ring-4 transition-shadow",
          busy
            ? "bg-gradient-to-br from-emerald-400 to-teal-500 shadow-[0_0_40px_rgba(16,185,129,0.35)] ring-emerald-200/50"
            : "bg-gradient-to-br from-rose-400 to-orange-500 shadow-[0_0_30px_rgba(251,113,133,0.35)] ring-rose-200/60",
        )}
      >
        <CameraIcon className="h-6 w-6 text-white" />
      </div>
    </div>
  );
}

export default function AiInputModeHero({ mode, title, subtitle, listening = false, busy = false }) {
  const gradient =
    mode === "voice"
      ? "from-violet-50/90 via-white to-indigo-50/80"
      : mode === "photo"
        ? "from-rose-50/90 via-white to-orange-50/70"
        : "from-sky-50/90 via-white to-indigo-50/70";

  return (
    <div className={cn("relative overflow-hidden rounded-2xl border border-zinc-200/70 bg-gradient-to-br px-4 py-5", gradient)}>
      <div className="pointer-events-none absolute -end-10 -top-10 h-32 w-32 rounded-full bg-white/50 blur-2xl" />
      <div className="relative flex flex-col items-center gap-3 text-center">
        {mode === "voice" ? <VoiceOrb listening={listening} busy={busy} /> : null}
        {mode === "text" ? <TextOrb busy={busy} /> : null}
        {mode === "photo" ? <PhotoOrb busy={busy} /> : null}
        <div>
          <div className="text-sm font-semibold text-zinc-900">{title}</div>
          {subtitle ? <div className="mt-1 text-xs text-zinc-600">{subtitle}</div> : null}
        </div>
        <span className="inline-flex items-center gap-1 rounded-full border border-violet-200/80 bg-violet-50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-violet-700">
          <span className="h-1.5 w-1.5 rounded-full bg-violet-500" />
          AI
        </span>
      </div>
    </div>
  );
}
