"use client";

import { useEffect } from "react";
import { cn } from "../../../../components/ui/cn";

/** Digital pizza slices assemble, hold, then dissolve. */
export default function PizzaAssemble({ onComplete, durationMs, className }) {
  useEffect(() => {
    const t = window.setTimeout(() => onComplete?.(), durationMs);
    return () => window.clearTimeout(t);
  }, [durationMs, onComplete]);

  const ms = Math.max(1, Number(durationMs) || 1100);

  return (
    <div
      className={cn(
        "pointer-events-none fixed inset-0 z-[200] flex items-center justify-center",
        className,
      )}
      style={{
        "--safrah-loader-ms": `${ms}ms`,
        background:
          "radial-gradient(circle at 50% 50%, #1a1a1d 0%, #151518 45%, #101013 100%)",
      }}
      role="presentation"
      aria-hidden
    >
      <div className="safrah-pizza-wrap">
        <svg
          className="safrah-pizza-assemble h-44 w-44 max-w-[72vw]"
          viewBox="0 0 160 160"
          xmlns="http://www.w3.org/2000/svg"
          shapeRendering="geometricPrecision"
        >
          <title>Loading</title>
          <g className="safrah-pizza-slice safrah-pizza-slice-1">
            <path className="safrah-pizza-stroke" d="M80 80 L80 24 A56 56 0 0 1 136 80 Z" />
            <path className="safrah-pizza-stroke-inner" d="M80 80 L80 42 A38 38 0 0 1 118 80" />
            <circle className="safrah-pizza-stroke-dot" cx="104" cy="52" r="6.2" />
          </g>
          <g className="safrah-pizza-slice safrah-pizza-slice-2" transform="rotate(90 80 80)">
            <path className="safrah-pizza-stroke" d="M80 80 L80 24 A56 56 0 0 1 136 80 Z" />
            <path className="safrah-pizza-stroke-inner" d="M80 80 L80 42 A38 38 0 0 1 118 80" />
            <circle className="safrah-pizza-stroke-dot" cx="104" cy="52" r="6.2" />
          </g>
          <g className="safrah-pizza-slice safrah-pizza-slice-3" transform="rotate(180 80 80)">
            <path className="safrah-pizza-stroke" d="M80 80 L80 24 A56 56 0 0 1 136 80 Z" />
            <path className="safrah-pizza-stroke-inner" d="M80 80 L80 42 A38 38 0 0 1 118 80" />
            <circle className="safrah-pizza-stroke-dot" cx="104" cy="52" r="6.2" />
          </g>
          <g className="safrah-pizza-slice safrah-pizza-slice-4" transform="rotate(270 80 80)">
            <path className="safrah-pizza-stroke" d="M80 80 L80 24 A56 56 0 0 1 136 80 Z" />
            <path className="safrah-pizza-stroke-inner" d="M80 80 L80 42 A38 38 0 0 1 118 80" />
            <circle className="safrah-pizza-stroke-dot" cx="104" cy="52" r="6.2" />
          </g>
        </svg>
      </div>

      <style jsx>{`
        .safrah-pizza-wrap {
          filter: drop-shadow(0 8px 18px rgba(242, 163, 17, 0.28));
        }
        .safrah-pizza-assemble {
          animation: safrahPizzaAssembleScene var(--safrah-loader-ms, 1100ms) ease-in-out forwards;
        }
        .safrah-pizza-slice {
          opacity: 0;
          animation: safrahPizzaSliceCycle var(--safrah-loader-ms, 1100ms) linear forwards;
        }
        .safrah-pizza-slice-1 {
          animation-delay: 0ms;
        }
        .safrah-pizza-slice-2 {
          animation-delay: calc(var(--safrah-loader-ms, 1100ms) * 0.08);
        }
        .safrah-pizza-slice-3 {
          animation-delay: calc(var(--safrah-loader-ms, 1100ms) * 0.16);
        }
        .safrah-pizza-slice-4 {
          animation-delay: calc(var(--safrah-loader-ms, 1100ms) * 0.24);
        }
        .safrah-pizza-stroke,
        .safrah-pizza-stroke-inner,
        .safrah-pizza-stroke-dot {
          fill: none;
          stroke: #f2a311;
          stroke-linecap: round;
          stroke-linejoin: round;
        }
        .safrah-pizza-stroke {
          stroke-width: 4.2;
        }
        .safrah-pizza-stroke-inner {
          stroke-width: 3.2;
        }
        .safrah-pizza-stroke-dot {
          stroke-width: 3;
        }
        @keyframes safrahPizzaAssembleScene {
          0% {
            opacity: 0;
            transform: scale(0.86);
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
            transform: scale(0.93);
          }
        }
        @keyframes safrahPizzaSliceCycle {
          0% {
            opacity: 0;
          }
          18% {
            opacity: 1;
          }
          66% {
            opacity: 1;
          }
          92% {
            opacity: 0;
          }
          100% {
            opacity: 0;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .safrah-pizza-assemble {
            animation: safrahPizzaReduced var(--safrah-loader-ms, 220ms) ease-out forwards;
          }
          .safrah-pizza-slice {
            animation: none !important;
            opacity: 1;
            transform: none;
          }
          @keyframes safrahPizzaReduced {
            from {
              opacity: 0;
            }
            to {
              opacity: 1;
            }
          }
        }
      `}</style>
    </div>
  );
}
