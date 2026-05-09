"use client";

import { useEffect, useId } from "react";
import { cn } from "../../../../components/ui/cn";

/** Pizza disc + steam wisps — paths drawn then drift up over loader duration */
export default function PizzaSteam({ onComplete, durationMs, className }) {
  const rid = useId().replace(/:/g, "");
  useEffect(() => {
    const t = window.setTimeout(() => onComplete?.(), durationMs);
    return () => window.clearTimeout(t);
  }, [durationMs, onComplete]);

  const ms = Math.max(1, Number(durationMs) || 1100);

  return (
    <div
      className={cn(
        "pointer-events-none fixed inset-0 z-[200] flex items-center justify-center",
        "bg-[#f8f5f0]",
        className,
      )}
      style={{ "--safrah-loader-ms": `${ms}ms` }}
      role="presentation"
      aria-hidden
    >
      <svg
        className="safrah-pizza-svg h-44 w-44 max-w-[75vw]"
        viewBox="0 0 200 200"
        xmlns="http://www.w3.org/2000/svg"
      >
        <title>Loading</title>
        <defs>
          <radialGradient id={`safrahPizzaCrust-${rid}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fde68a" />
            <stop offset="70%" stopColor="#eab308" />
            <stop offset="100%" stopColor="#ca8a04" />
          </radialGradient>
          <radialGradient id={`safrahPizzaCheese-${rid}`} cx="48%" cy="45%" r="42%">
            <stop offset="0%" stopColor="#fffbeb" />
            <stop offset="100%" stopColor="#fcd34d" />
          </radialGradient>
        </defs>
        <path
          className="safrah-pizza-steam safrah-pizza-steam-0"
          d="M72 52 Q76 30 88 22 Q100 34 96 54"
          fill="none"
          stroke="rgba(90,90,90,0.4)"
          strokeWidth="3"
          strokeLinecap="round"
          pathLength="100"
          strokeDasharray="100"
          strokeDashoffset="100"
        />
        <path
          className="safrah-pizza-steam safrah-pizza-steam-1"
          d="M100 46 Q104 26 116 18 Q128 30 124 50"
          fill="none"
          stroke="rgba(85,85,85,0.38)"
          strokeWidth="2.5"
          strokeLinecap="round"
          pathLength="100"
          strokeDasharray="100"
          strokeDashoffset="100"
        />
        <path
          className="safrah-pizza-steam safrah-pizza-steam-2"
          d="M128 54 Q132 36 142 28 Q150 38 146 56"
          fill="none"
          stroke="rgba(95,95,95,0.36)"
          strokeWidth="2.5"
          strokeLinecap="round"
          pathLength="100"
          strokeDasharray="100"
          strokeDashoffset="100"
        />
        <circle cx="100" cy="118" r="62" fill={`url(#safrahPizzaCrust-${rid})`} />
        <circle cx="100" cy="118" r="54" fill={`url(#safrahPizzaCheese-${rid})`} />
        {[ [82, 102], [118, 96], [96, 126], [126, 122], [106, 108] ].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="8" fill="#b91c1c" opacity="0.88" />
        ))}
      </svg>

      <style jsx>{`
        .safrah-pizza-svg {
          animation: safrahPizzaScene var(--safrah-loader-ms, 1100ms) ease-in-out forwards;
        }
        .safrah-pizza-steam {
          animation: safrahSteamStroke var(--safrah-loader-ms, 1100ms) ease-out forwards;
        }
        .safrah-pizza-steam-0 {
          animation-delay: 0ms;
        }
        .safrah-pizza-steam-1 {
          animation-delay: 70ms;
        }
        .safrah-pizza-steam-2 {
          animation-delay: 130ms;
        }
        @keyframes safrahPizzaScene {
          0% {
            opacity: 0;
            transform: translateY(14px) scale(0.93);
          }
          12% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
          78% {
            opacity: 1;
          }
          100% {
            opacity: 0;
            transform: translateY(-10px) scale(1.02);
          }
        }
        @keyframes safrahSteamStroke {
          0% {
            stroke-dashoffset: 100;
            opacity: 0;
            transform: translateY(16px);
          }
          22% {
            stroke-dashoffset: 0;
            opacity: 0.85;
          }
          55% {
            opacity: 0.65;
            transform: translateY(-8px);
          }
          100% {
            stroke-dashoffset: 0;
            opacity: 0;
            transform: translateY(-36px);
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .safrah-pizza-svg {
            animation: safrahPizzaReduced var(--safrah-loader-ms, 220ms) ease-out forwards;
          }
          .safrah-pizza-steam {
            animation: safrahSteamReduced var(--safrah-loader-ms, 220ms) ease-out forwards !important;
            stroke-dashoffset: 0 !important;
          }
          @keyframes safrahPizzaReduced {
            0% {
              opacity: 0;
            }
            100% {
              opacity: 1;
            }
          }
          @keyframes safrahSteamReduced {
            0% {
              opacity: 0;
            }
            100% {
              opacity: 0.4;
            }
          }
        }
      `}</style>
    </div>
  );
}
