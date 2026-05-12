"use client";

import { useEffect, useRef } from "react";
import lottie from "lottie-web";
import { cn } from "../../../../components/ui/cn";
import barbecueAnimation from "../../../../lottie/Barbecue.json";

/** Barbecue Lottie JSON loader. */
export default function GrillEmbers({ onComplete, durationMs, className }) {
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
          animationData: barbecueAnimation,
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
        "bg-gradient-to-b from-zinc-950 via-zinc-900 to-black",
        originalColorClassName(className),
      )}
      role="presentation"
      aria-hidden
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-90"
        style={{
          background:
            "radial-gradient(ellipse 55% 45% at 50% 58%, rgba(234, 88, 12, 0.42) 0%, transparent 65%)",
        }}
      />
      <div
        ref={animHostRef}
        className="relative z-[1] h-[min(68vw,340px)] w-[min(68vw,340px)] max-h-[74vh] max-w-[88vw]"
      />
    </div>
  );
}

function originalColorClassName(className) {
  return String(className || "")
    .split(/\s+/)
    .filter((part) => part && !part.startsWith("safrah-loader-variant-") && !part.startsWith("safrah-loader-intensity-"))
    .join(" ");
}
