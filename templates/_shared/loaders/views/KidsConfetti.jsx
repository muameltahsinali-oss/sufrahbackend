"use client";

import { useEffect, useRef } from "react";
import lottie from "lottie-web";
import { cn } from "../../../../components/ui/cn";
import hatterAnimation from "../../../../lottie/hatter.json";

/** Kids loader — playful Hatter Lottie kept in its original colors. */
export default function KidsConfetti({ onComplete, durationMs, className }) {
  const animHostRef = useRef(null);

  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      const t = window.setTimeout(() => onComplete?.(), 100);
      return () => window.clearTimeout(t);
    }

    const host = animHostRef.current;
    const anim = host
      ? lottie.loadAnimation({
          container: host,
          renderer: "svg",
          loop: true,
          autoplay: true,
          animationData: hatterAnimation,
          rendererSettings: {
            preserveAspectRatio: "xMidYMid meet",
            progressiveLoad: true,
          },
        })
      : null;

    const t = window.setTimeout(() => onComplete?.(), durationMs);
    return () => {
      window.clearTimeout(t);
      anim?.destroy();
    };
  }, [durationMs, onComplete]);

  return (
    <div
      className={cn(
        "pointer-events-none fixed inset-0 z-[200] flex items-center justify-center",
        "bg-gradient-to-b from-white to-sky-50/70",
        originalColorClassName(className),
      )}
      role="presentation"
      aria-hidden
    >
      <div
        ref={animHostRef}
        className="relative h-[min(72vw,380px)] w-[min(72vw,380px)] max-h-[72vh] max-w-[88vw]"
      />
    </div>
  );
}

function originalColorClassName(className) {
  return String(className || "")
    .split(/\s+/)
    .filter(
      (part) =>
        part &&
        !part.startsWith("safrah-loader-variant-") &&
        !part.startsWith("safrah-loader-intensity-"),
    )
    .join(" ");
}
