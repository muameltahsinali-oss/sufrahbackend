"use client";

import { useEffect } from "react";
import { cn } from "../../../../components/ui/cn";

export default function BakeryDust({ onComplete, durationMs, className }) {
  useEffect(() => {
    const t = window.setTimeout(() => onComplete?.(), durationMs);
    return () => window.clearTimeout(t);
  }, [durationMs, onComplete]);

  const ms = Math.max(1, Number(durationMs) || 1100);
  const flour = [0, 1, 2, 3, 4, 5, 6, 7];

  return (
    <div
      className={cn(
        "pointer-events-none fixed inset-0 z-[200] overflow-hidden",
        "bg-gradient-to-b from-amber-50/98 to-orange-50/95 dark:from-zinc-900 dark:to-zinc-950",
        className,
      )}
      style={{ "--safrah-loader-ms": `${ms}ms` }}
      role="presentation"
      aria-hidden
    >
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-6">
        <svg
          className="safrah-bakery-croissant h-28 w-28 text-amber-700/90"
          viewBox="0 0 120 120"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <title>Loading</title>
          {/* Croissant body */}
          <path
            d="M60 24c-28 8-44 32-44 52 0 16 20 28 44 28s44-12 44-28c0-20-16-44-44-52z"
            fill="currentColor"
            opacity="0.2"
          />
          <path
            d="M60 30c-22 7-36 28-36 46 0 12 16 22 36 22s36-10 36-22c0-18-14-39-36-46z"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinejoin="round"
            fill="none"
          />
          {/* Layers */}
          <path
            d="M34 58c10-6 32-6 52 0M40 72c8-4 24-4 40 0M48 86c6-3 18-3 24 0"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            opacity="0.45"
          />
        </svg>

        <svg
          className="safrah-bakery-flour pointer-events-none absolute h-full w-full"
          viewBox="0 0 200 200"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden
        >
          {flour.map((i) => (
            <circle
              key={i}
              className={`safrah-bakery-dot safrah-bakery-dot-${i}`}
              cx={40 + (i * 19) % 120}
              cy={35 + (i * 23) % 90}
              r={2 + (i % 3)}
              fill="rgba(180, 83, 9, 0.35)"
            />
          ))}
        </svg>
      </div>
      <style jsx>{`
        .safrah-bakery-croissant {
          animation: safrahBakeryPop var(--safrah-loader-ms, 1100ms) ease-in-out forwards;
        }
        @keyframes safrahBakeryPop {
          0% {
            opacity: 0;
            transform: translateY(8px) scale(0.94);
          }
          18% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
          75% {
            opacity: 1;
          }
          100% {
            opacity: 0;
            transform: translateY(-4px) scale(1.02);
          }
        }
        .safrah-bakery-dot {
          opacity: 0;
          animation: safrahBakeryDust var(--safrah-loader-ms, 1100ms) ease-out forwards;
        }
        .safrah-bakery-dot-0 {
          animation-delay: 0ms;
        }
        .safrah-bakery-dot-1 {
          animation-delay: 40ms;
        }
        .safrah-bakery-dot-2 {
          animation-delay: 80ms;
        }
        .safrah-bakery-dot-3 {
          animation-delay: 120ms;
        }
        .safrah-bakery-dot-4 {
          animation-delay: 160ms;
        }
        .safrah-bakery-dot-5 {
          animation-delay: 200ms;
        }
        .safrah-bakery-dot-6 {
          animation-delay: 240ms;
        }
        .safrah-bakery-dot-7 {
          animation-delay: 280ms;
        }
        @keyframes safrahBakeryDust {
          0% {
            opacity: 0;
            transform: translateY(12px);
          }
          25% {
            opacity: 0.85;
          }
          70% {
            opacity: 0.6;
            transform: translateY(-28px);
          }
          100% {
            opacity: 0;
            transform: translateY(-48px);
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .safrah-bakery-croissant {
            animation: safrahBakeryReduced var(--safrah-loader-ms, 220ms) ease-out forwards;
          }
          .safrah-bakery-dot {
            animation: none;
            opacity: 0.35;
          }
          @keyframes safrahBakeryReduced {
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
