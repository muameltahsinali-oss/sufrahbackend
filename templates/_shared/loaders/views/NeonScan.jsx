"use client";

import { useEffect } from "react";
import { cn } from "../../../../components/ui/cn";
import neonGif from "../../../../tawlahgif/neon.gif";

/** Neon loader rendered from GIF asset. */
export default function NeonScan({ onComplete, durationMs, className }) {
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
        className,
      )}
      style={{ background: "radial-gradient(circle at 50% 50%, #1a1a1d 0%, #151518 45%, #101013 100%)" }}
      role="presentation"
      aria-hidden
    >
      <img
        src={typeof neonGif === "string" ? neonGif : neonGif?.src}
        alt=""
        className="block h-[min(68vw,320px)] w-[min(68vw,320px)] max-h-[72vh] max-w-[86vw] object-contain"
        loading="eager"
        draggable={false}
      />
    </div>
  );
}
