"use client";

import { useEffect } from "react";
import "@dotlottie/player-component";
import { cn } from "../../../../components/ui/cn";

/** Dish reveal loader rendered from a DotLottie asset. */
export default function DishReveal({ onComplete, durationMs, className }) {
  useEffect(() => {
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const t = window.setTimeout(() => onComplete?.(), 100);
      return () => window.clearTimeout(t);
    }

    const t = window.setTimeout(() => onComplete?.(), durationMs);
    return () => window.clearTimeout(t);
  }, [durationMs, onComplete]);

  return (
    <div
      className={cn(
        "pointer-events-none fixed inset-0 z-[200] flex items-center justify-center",
        "bg-gradient-to-b from-zinc-950 via-zinc-900 to-black",
        originalColorClassName(className),
      )}
      role="presentation"
      aria-hidden
    >
      <div className="h-[min(72vw,360px)] w-[min(72vw,360px)] max-h-[76vh] max-w-[90vw]">
        <dotlottie-player
          src="/loaders/Main.lottie"
          autoplay
          loop
          background="transparent"
          style={{ width: "100%", height: "100%" }}
        />
      </div>
    </div>
  );
}

function originalColorClassName(className) {
  return String(className || "")
    .split(/\s+/)
    .filter((part) => part && !part.startsWith("safrah-loader-variant-") && !part.startsWith("safrah-loader-intensity-"))
    .join(" ");
}
