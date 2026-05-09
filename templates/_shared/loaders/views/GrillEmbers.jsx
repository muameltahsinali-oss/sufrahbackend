"use client";

import { useEffect } from "react";
import { cn } from "../../../../components/ui/cn";

/** Grill grate + rising ember sparks — synced to --safrah-loader-ms */
export default function GrillEmbers({ onComplete, durationMs, className }) {
  useEffect(() => {
    const t = window.setTimeout(() => onComplete?.(), durationMs);
    return () => window.clearTimeout(t);
  }, [durationMs, onComplete]);

  const ms = Math.max(1, Number(durationMs) || 1100);

  return (
    <div
      className={cn(
        "pointer-events-none fixed inset-0 z-[200] flex flex-col items-center justify-center",
        "bg-gradient-to-b from-zinc-950 via-zinc-900 to-black",
        className,
      )}
      style={{ "--safrah-loader-ms": `${ms}ms` }}
      role="presentation"
      aria-hidden
    >
      {/* Ambient heat */}
      <div
        className="safrah-grill-ambient pointer-events-none absolute inset-0 opacity-90"
        style={{
          background:
            "radial-gradient(ellipse 55% 45% at 50% 58%, color-mix(in oklab, var(--safrah-primary) 45%, #ea580c) 0%, transparent 65%)",
        }}
      />

      <svg
        className="safrah-grill-svg relative z-[1] h-56 w-72 max-w-[90vw]"
        viewBox="0 0 320 220"
        xmlns="http://www.w3.org/2000/svg"
      >
        <title>Loading</title>
        {/* Ember particles */}
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <circle
            key={i}
            className={`safrah-grill-ember safrah-grill-ember-${i}`}
            cx={52 + (i % 3) * 108}
            cy={148 + (i % 2) * 8}
            r={3 + (i % 3)}
            fill="color-mix(in oklab, var(--safrah-primary) 70%, #f97316)"
            opacity="0"
          />
        ))}
        {/* Grill bars */}
        <g stroke="#94a3b8" strokeWidth="3" strokeLinecap="round" opacity="0.55">
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <line key={i} x1={40 + i * 36} y1="118" x2={40 + i * 36} y2="178" />
          ))}
        </g>
        <rect x="34" y="112" width="252" height="72" rx="10" fill="none" stroke="#64748b" strokeWidth="2" opacity="0.45" />
        {/* Fire core glow */}
        <ellipse
          className="safrah-grill-core"
          cx="160"
          cy="165"
          rx="72"
          ry="22"
          fill="color-mix(in oklab, var(--safrah-primary) 55%, #dc2626)"
          opacity="0.35"
        />
      </svg>

      <style jsx>{`
        .safrah-grill-ambient {
          animation: safrahGrillAmbientPulse calc(var(--safrah-loader-ms, 1100ms) * 0.9) ease-in-out infinite
            alternate;
        }
        .safrah-grill-core {
          animation: safrahGrillCorePulse calc(var(--safrah-loader-ms, 1100ms) * 0.75) ease-in-out infinite
            alternate;
        }
        .safrah-grill-ember {
          animation: safrahGrillEmberRise var(--safrah-loader-ms, 1100ms) ease-out forwards;
        }
        .safrah-grill-ember-0 {
          animation-delay: 0ms;
        }
        .safrah-grill-ember-1 {
          animation-delay: 80ms;
        }
        .safrah-grill-ember-2 {
          animation-delay: 160ms;
        }
        .safrah-grill-ember-3 {
          animation-delay: 240ms;
        }
        .safrah-grill-ember-4 {
          animation-delay: 120ms;
        }
        .safrah-grill-ember-5 {
          animation-delay: 200ms;
        }
        @keyframes safrahGrillAmbientPulse {
          from {
            opacity: 0.78;
          }
          to {
            opacity: 1;
          }
        }
        @keyframes safrahGrillCorePulse {
          from {
            opacity: 0.28;
          }
          to {
            opacity: 0.48;
          }
        }
        @keyframes safrahGrillEmberRise {
          0% {
            opacity: 0;
            transform: translateY(18px);
          }
          18% {
            opacity: 0.95;
          }
          70% {
            opacity: 0.65;
          }
          100% {
            opacity: 0;
            transform: translateY(-72px);
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .safrah-grill-ambient,
          .safrah-grill-core {
            animation: none;
            opacity: 0.85;
          }
          .safrah-grill-ember {
            animation: safrahGrillReduced var(--safrah-loader-ms, 220ms) ease-out forwards;
          }
          @keyframes safrahGrillReduced {
            0% {
              opacity: 0;
            }
            100% {
              opacity: 0.75;
            }
          }
        }
      `}</style>
    </div>
  );
}
