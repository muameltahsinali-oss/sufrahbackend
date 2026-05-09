"use client";

import { useEffect } from "react";
import { cn } from "../../../../components/ui/cn";

/** Fast-food–friendly mark: layered bun + flame — uses --safrah-primary */
export default function FadeBrand({ onComplete, durationMs, className }) {
  useEffect(() => {
    const t = window.setTimeout(() => onComplete?.(), durationMs);
    return () => window.clearTimeout(t);
  }, [durationMs, onComplete]);

  const ms = Math.max(1, Number(durationMs) || 1100);

  return (
    <div
      className={cn(
        "pointer-events-none fixed inset-0 z-[200] flex items-center justify-center",
        "bg-white/96 dark:bg-zinc-950/96",
        className,
      )}
      style={{ "--safrah-loader-ms": `${ms}ms` }}
      role="presentation"
      aria-hidden
    >
      <div className="safrah-fade-brand-aura pointer-events-none absolute inset-0" />
      <div className="safrah-fade-brand-wrap flex flex-col items-center gap-4">
        <svg
          className="safrah-fade-brand-svg relative z-[1] h-24 w-24 text-[var(--safrah-primary,#111827)]"
          viewBox="0 0 120 120"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden
        >
          <title>Loading</title>
          {/* Flame */}
          <path
            className="safrah-fade-brand-flame"
            d="M60 18c-8 12-18 22-18 38 0 18 14 32 32 32s32-14 32-32c0-16-10-26-18-38-4 10-8 18-14 22 2-8 2-16-14-22z"
            fill="currentColor"
            opacity="0.92"
          />
          {/* Bun top */}
          <ellipse cx="60" cy="52" rx="44" ry="18" fill="currentColor" opacity="0.22" />
          <path
            d="M22 56c4-10 18-16 38-16s34 6 38 16v8H22v-8z"
            fill="currentColor"
            opacity="0.35"
          />
          {/* Patty */}
          <rect x="22" y="64" width="76" height="12" rx="4" fill="currentColor" opacity="0.55" />
          {/* Cheese */}
          <path d="M24 72h72l-6 8H30l-6-8z" fill="currentColor" opacity="0.4" />
          {/* Bun bottom */}
          <path
            d="M20 84h80c0 12-16 20-40 20s-40-8-40-20z"
            fill="currentColor"
            opacity="0.32"
          />
        </svg>
      </div>
      <style jsx>{`
        .safrah-fade-brand-aura {
          background: radial-gradient(
            ellipse at center,
            color-mix(in oklab, var(--safrah-primary) 12%, transparent) 0%,
            transparent 62%
          );
          opacity: 0.7;
        }
        .safrah-fade-brand-wrap {
          animation: safrahFadeBrandScene var(--safrah-loader-ms, 1100ms) ease-in-out forwards;
        }
        .safrah-fade-brand-flame {
          transform-origin: 60px 40px;
          animation: safrahFadeBrandFlame calc(var(--safrah-loader-ms, 1100ms) * 0.35) ease-in-out infinite
            alternate;
        }
        @keyframes safrahFadeBrandScene {
          0% {
            opacity: 0;
            transform: scale(0.88);
          }
          12% {
            opacity: 1;
            transform: scale(1);
          }
          78% {
            opacity: 1;
            transform: scale(1);
          }
          100% {
            opacity: 0;
            transform: scale(1.02);
          }
        }
        @keyframes safrahFadeBrandFlame {
          from {
            transform: rotate(-2deg) scaleY(1);
          }
          to {
            transform: rotate(2deg) scaleY(1.06);
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .safrah-fade-brand-wrap {
            animation: safrahFadeBrandReduced var(--safrah-loader-ms, 220ms) ease-out forwards;
          }
          .safrah-fade-brand-flame {
            animation: none;
          }
          @keyframes safrahFadeBrandReduced {
            0% {
              opacity: 0;
            }
            100% {
              opacity: 1;
            }
          }
        }
      `}</style>
    </div>
  );
}
