"use client";

import { useEffect, useId } from "react";
import { cn } from "../../../../components/ui/cn";

export default function LuxuryCurtain({ onComplete, durationMs, className }) {
  const gid = useId().replace(/:/g, "");
  useEffect(() => {
    const t = window.setTimeout(() => onComplete?.(), durationMs);
    return () => window.clearTimeout(t);
  }, [durationMs, onComplete]);

  const ms = Math.max(1, Number(durationMs) || 1100);

  return (
    <div
      className={cn("pointer-events-none fixed inset-0 z-[200]", className)}
      style={{ "--safrah-loader-ms": `${ms}ms` }}
      role="presentation"
      aria-hidden
    >
      <div className="safrah-lux-lift absolute inset-0">
        <div className="safrah-lux-curtain absolute inset-0 z-[1]" />
        <div className="safrah-lux-drape absolute inset-0 z-[2]" />

        <svg
          className="safrah-lux-rail pointer-events-none absolute inset-x-0 top-0 z-[4] h-[4.25rem] w-full"
          viewBox="0 0 400 68"
          preserveAspectRatio="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id={`safrahLuxGold-${gid}`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#1a130c" />
              <stop offset="30%" stopColor="color-mix(in oklab, var(--safrah-primary) 56%, #c7a15a)" />
              <stop offset="52%" stopColor="#f4e4c2" />
              <stop offset="74%" stopColor="color-mix(in oklab, var(--safrah-primary) 52%, #c39a52)" />
              <stop offset="100%" stopColor="#17110b" />
            </linearGradient>
            <linearGradient id={`safrahLuxSheen-${gid}`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="transparent" />
              <stop offset="50%" stopColor="rgba(255, 247, 228, 0.5)" />
              <stop offset="100%" stopColor="transparent" />
            </linearGradient>
          </defs>
          <path
            d="M0 34 Q100 10 200 34 T400 34 L400 58 L0 58 Z"
            fill={`url(#safrahLuxGold-${gid})`}
            opacity="0.96"
          />
          <path
            className="safrah-lux-sheen"
            d="M0 42 H400"
            stroke={`url(#safrahLuxSheen-${gid})`}
            strokeWidth="2"
            opacity="0"
          />
        </svg>
      </div>

      <style jsx>{`
        .safrah-lux-lift {
          animation: safrahLuxLift var(--safrah-loader-ms, 1100ms) cubic-bezier(0.46, 0, 0.2, 1) forwards;
          will-change: transform, opacity;
        }
        .safrah-lux-curtain {
          background: linear-gradient(
            180deg,
            color-mix(in oklab, var(--safrah-primary) 62%, #080707) 0%,
            color-mix(in oklab, var(--safrah-primary) 30%, #120e0c) 44%,
            rgba(14, 11, 9, 0.72) 75%,
            transparent 100%
          );
          box-shadow: inset 0 1px 0 rgba(255, 247, 224, 0.18), inset 0 -24px 52px rgba(0, 0, 0, 0.45);
        }
        .safrah-lux-drape {
          background: repeating-linear-gradient(
            90deg,
            rgba(255, 255, 255, 0.07) 0px,
            rgba(255, 255, 255, 0.02) 24px,
            rgba(0, 0, 0, 0.08) 48px
          );
          opacity: 0.28;
          mix-blend-mode: overlay;
        }
        .safrah-lux-sheen {
          animation: safrahLuxSheen calc(var(--safrah-loader-ms, 1100ms) * 0.5) ease-out 80ms forwards;
        }
        @keyframes safrahLuxLift {
          0% {
            transform: translateY(0);
            opacity: 1;
          }
          68% {
            transform: translateY(0);
            opacity: 1;
          }
          100% {
            transform: translateY(-100%);
            opacity: 0;
          }
        }
        @keyframes safrahLuxSheen {
          0% {
            opacity: 0;
            transform: translateX(-26%);
          }
          45% {
            opacity: 0.95;
          }
          100% {
            opacity: 0;
            transform: translateX(26%);
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .safrah-lux-lift {
            animation: safrahLuxReduced var(--safrah-loader-ms, 220ms) ease-out forwards;
          }
          .safrah-lux-sheen {
            animation: none;
            opacity: 0;
          }
          .safrah-lux-drape {
            opacity: 0.14;
          }
          @keyframes safrahLuxReduced {
            0% {
              opacity: 1;
            }
            100% {
              opacity: 0;
            }
          }
        }
      `}</style>
    </div>
  );
}
