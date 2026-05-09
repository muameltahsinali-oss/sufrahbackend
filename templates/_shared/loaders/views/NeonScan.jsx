"use client";

import { useEffect, useMemo } from "react";
import { cn } from "../../../../components/ui/cn";

/** Futuristic scan lines — duration synced to PageLoaderHost via --safrah-loader-ms */
export default function NeonScan({ onComplete, durationMs, className }) {
  useEffect(() => {
    const t = window.setTimeout(() => onComplete?.(), durationMs);
    return () => window.clearTimeout(t);
  }, [durationMs, onComplete]);

  const ms = Math.max(1, Number(durationMs) || 1100);
  const secondaryDelayMs = useMemo(() => Math.round(ms * 0.22), [ms]);

  return (
    <div
      className={cn(
        "pointer-events-none fixed inset-0 z-[200] overflow-hidden bg-[#050514]",
        className,
      )}
      style={{
        "--safrah-loader-ms": `${ms}ms`,
      }}
      role="presentation"
      aria-hidden
    >
      {/* Subtle grid — SVG so it reads “tech” even before motion */}
      <svg
        className="safrah-neon-grid absolute inset-0 h-full w-full opacity-[0.1]"
        viewBox="0 0 400 800"
        preserveAspectRatio="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="safrahNeonGridFade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3b3f5c" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#050514" stopOpacity="0" />
          </linearGradient>
        </defs>
        <rect width="400" height="800" fill="url(#safrahNeonGridFade)" />
        {[40, 120, 200, 280, 360].map((x) => (
          <line key={x} x1={x} y1="0" x2={x} y2="800" stroke="#5b6078" strokeWidth="0.35" />
        ))}
        {[80, 160, 240, 320, 400, 480, 560, 640, 720].map((y) => (
          <line key={y} x1="0" y1={y} x2="400" y2={y} stroke="#4a4f68" strokeWidth="0.25" />
        ))}
      </svg>
      <div className="safrah-neon-vignette pointer-events-none absolute inset-0" />

      <div
        className="safrah-neon-primary absolute inset-x-0 left-0 right-0 h-[4px]"
        style={{
          top: "-8px",
          background:
            "linear-gradient(90deg, transparent 0%, var(--safrah-primary) 35%, var(--safrah-accent, var(--safrah-primary)) 65%, transparent 100%)",
          boxShadow:
            "0 0 28px color-mix(in oklab, var(--safrah-primary) 75%, transparent), 0 0 60px color-mix(in oklab, var(--safrah-primary) 35%, transparent)",
        }}
      />
      <div
        className="safrah-neon-secondary absolute inset-x-0 h-[2px] opacity-90"
        style={{
          top: "-8px",
          background:
            "linear-gradient(90deg, transparent 6%, rgba(255,255,255,0.55) 50%, transparent 94%)",
          animationDelay: `${secondaryDelayMs}ms`,
        }}
      />

      <style jsx>{`
        .safrah-neon-vignette {
          background: radial-gradient(
            ellipse at 50% 50%,
            transparent 0%,
            rgba(5, 5, 20, 0.22) 62%,
            rgba(5, 5, 20, 0.6) 100%
          );
        }
        .safrah-neon-primary {
          animation: safrahNeonSweep var(--safrah-loader-ms, 1100ms) cubic-bezier(0.33, 0.85, 0.42, 1)
            forwards;
        }
        .safrah-neon-secondary {
          animation: safrahNeonSweep var(--safrah-loader-ms, 1100ms) cubic-bezier(0.33, 0.85, 0.42, 1)
            forwards;
        }
        @keyframes safrahNeonSweep {
          0% {
            transform: translateY(0);
            opacity: 0.95;
          }
          100% {
            transform: translateY(110vh);
            opacity: 0.35;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .safrah-neon-primary,
          .safrah-neon-secondary {
            animation: safrahNeonReduced var(--safrah-loader-ms, 220ms) ease-out forwards;
          }
          @keyframes safrahNeonReduced {
            0% {
              opacity: 0;
            }
            100% {
              opacity: 0.85;
              transform: translateY(45vh);
            }
          }
        }
      `}</style>
    </div>
  );
}
