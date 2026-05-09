"use client";

import { useEffect } from "react";
import { cn } from "../../../../components/ui/cn";

/** Editorial thin rule + corner ticks — stroke draws along duration */
export default function FineLine({ onComplete, durationMs, className }) {
  useEffect(() => {
    const t = window.setTimeout(() => onComplete?.(), durationMs);
    return () => window.clearTimeout(t);
  }, [durationMs, onComplete]);

  const ms = Math.max(1, Number(durationMs) || 1100);

  return (
    <div
      className={cn(
        "pointer-events-none fixed inset-0 z-[200] flex items-center justify-center bg-gradient-to-b from-white via-zinc-50 to-white",
        className,
      )}
      style={{ "--safrah-loader-ms": `${ms}ms`, color: "var(--safrah-ink, #0a0a0a)" }}
      role="presentation"
      aria-hidden
    >
      <div className="safrah-fine-line-aura pointer-events-none absolute inset-0" />
      <svg
        className="safrah-fine-line-svg relative z-[1] h-16 w-64 max-w-[85vw]"
        viewBox="0 0 320 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <title>Loading</title>
        {/* Corner ticks */}
        <path
          d="M8 32h24M288 32h24M32 20v24M288 20v24"
          stroke="currentColor"
          strokeWidth="0.75"
          strokeLinecap="square"
          opacity="0.35"
        />
        {/* Main rule */}
        <path
          className="safrah-fine-line-stroke"
          pathLength="100"
          d="M48 32h224"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeLinecap="square"
          strokeDasharray="100"
          strokeDashoffset="100"
        />
      </svg>
      <style jsx>{`
        .safrah-fine-line-aura {
          background: radial-gradient(ellipse at center, rgba(0, 0, 0, 0.05) 0%, transparent 62%);
          opacity: 0.65;
        }
        .safrah-fine-line-svg {
          opacity: 0;
          animation: safrahFineLineFade calc(var(--safrah-loader-ms, 1100ms) * 0.12) ease-out forwards;
        }
        .safrah-fine-line-stroke {
          animation: safrahFineLineDraw var(--safrah-loader-ms, 1100ms) ease-in-out forwards;
        }
        @keyframes safrahFineLineFade {
          to {
            opacity: 1;
          }
        }
        @keyframes safrahFineLineDraw {
          0% {
            stroke-dashoffset: 100;
            opacity: 0.3;
          }
          28% {
            stroke-dashoffset: 0;
            opacity: 1;
          }
          72% {
            stroke-dashoffset: 0;
            opacity: 1;
          }
          100% {
            stroke-dashoffset: 0;
            opacity: 0;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .safrah-fine-line-svg {
            opacity: 1;
            animation: none;
          }
          .safrah-fine-line-stroke {
            stroke-dashoffset: 0 !important;
            animation: safrahFineLineReduced var(--safrah-loader-ms, 220ms) ease-out forwards;
          }
          @keyframes safrahFineLineReduced {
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
