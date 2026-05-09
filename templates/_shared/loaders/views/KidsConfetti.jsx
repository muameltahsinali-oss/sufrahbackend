"use client";

import { useEffect } from "react";
import { cn } from "../../../../components/ui/cn";

const COLORS = ["#fbbf24", "#f97316", "#ec4899", "#22c55e", "#3b82f6"];

export default function KidsConfetti({ onComplete, durationMs, className }) {
  useEffect(() => {
    const t = window.setTimeout(() => onComplete?.(), durationMs);
    return () => window.clearTimeout(t);
  }, [durationMs, onComplete]);

  const ms = Math.max(1, Number(durationMs) || 1100);
  const bits = Array.from({ length: 24 }, (_, i) => i);
  return (
    <div
      className={cn(
        "pointer-events-none fixed inset-0 z-[200] overflow-hidden bg-gradient-to-b from-white to-sky-50/70",
        className,
      )}
      style={{ "--safrah-loader-ms": `${ms}ms` }}
      role="presentation"
      aria-hidden
    >
      <div className="safrah-kids-sparkle pointer-events-none absolute inset-0" />
      {bits.map((i) => (
        <span
          key={i}
          className="safrah-confetti-bit absolute"
          style={{
            backgroundColor: COLORS[i % COLORS.length],
            left: `${(i * 37) % 100}%`,
            top: `${(i * 53) % 40}%`,
            width: `${6 + (i % 3) * 2}px`,
            height: `${6 + (i % 2) * 2}px`,
            borderRadius: i % 4 === 0 ? "999px" : "3px",
            animationDelay: `${i * 0.025}s`,
          }}
        />
      ))}
      <style jsx>{`
        .safrah-kids-sparkle {
          background: radial-gradient(
            ellipse at 50% 20%,
            color-mix(in oklab, var(--safrah-primary) 16%, transparent) 0%,
            transparent 54%
          );
          opacity: 0.65;
        }
        .safrah-confetti-bit {
          animation: pop var(--safrah-loader-ms, 1100ms) cubic-bezier(0.2, 0.7, 0.2, 1) forwards;
          box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.25) inset;
        }
        @keyframes pop {
          0% {
            transform: translateY(0) translateX(0) rotate(0deg) scale(0.7);
            opacity: 0;
          }
          18% {
            opacity: 1;
          }
          100% {
            transform: translateY(112vh) translateX(-10px) rotate(320deg) scale(1.05);
            opacity: 0;
          }
        }
        .safrah-confetti-bit:nth-child(odd) {
          animation-name: popAlt;
        }
        @keyframes popAlt {
          0% {
            transform: translateY(0) translateX(0) rotate(0deg) scale(0.7);
            opacity: 0;
          }
          20% {
            opacity: 1;
          }
          100% {
            transform: translateY(108vh) translateX(12px) rotate(-300deg) scale(1);
            opacity: 0;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .safrah-confetti-bit {
            animation: kidsReduced var(--safrah-loader-ms, 220ms) ease-out forwards !important;
          }
          @keyframes kidsReduced {
            0% {
              opacity: 0;
              transform: scale(0.8);
            }
            100% {
              opacity: 0.9;
              transform: scale(1);
            }
          }
        }
      `}</style>
    </div>
  );
}
