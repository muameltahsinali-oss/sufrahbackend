"use client";

import { useId, useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { cn } from "../../../../components/ui/cn";

export default function HeroClocheReveal({ active = true, onDone, className = "" }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const rootRef = useRef(null);
  const domeRef = useRef(null);
  const plateRef = useRef(null);
  const steamRef = useRef(null);

  useLayoutEffect(() => {
    if (!active) {
      onDone?.();
      return undefined;
    }

    const root = rootRef.current;
    const dome = domeRef.current;
    const plate = plateRef.current;
    const steam = steamRef.current;
    if (!root || !dome || !plate || !steam) {
      onDone?.();
      return undefined;
    }

    const timeline = gsap.timeline({
      defaults: { ease: "power2.out" },
      onComplete: () => onDone?.(),
    });

    timeline
      .set([dome, steam], { transformOrigin: "50% 50%" })
      .fromTo(plate, { scale: 0.92, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.35 })
      .fromTo(dome, { y: 0, rotate: 0, opacity: 1 }, { y: -42, rotate: -7, opacity: 0, duration: 0.7 }, 0.05)
      .fromTo(steam, { y: 10, opacity: 0 }, { y: -10, opacity: 0.6, duration: 0.45 }, 0.22)
      .to(root, { opacity: 0, duration: 0.25 }, ">-0.05");

    return () => timeline.kill();
  }, [active, onDone]);

  return (
    <div ref={rootRef} className={cn("pointer-events-none absolute inset-0 z-20 grid place-items-center", className)} aria-hidden>
      <svg viewBox="0 0 220 160" className="h-32 w-44 drop-shadow-[0_16px_24px_rgba(0,0,0,0.25)] sm:h-36 sm:w-52">
        <defs>
          <radialGradient id={`clocheGlow-${uid}`} cx="50%" cy="40%" r="70%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.95)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0.25)" />
          </radialGradient>
        </defs>
        <ellipse ref={plateRef} cx="110" cy="128" rx="72" ry="16" fill="rgba(255,255,255,0.8)" />
        <g ref={steamRef}>
          <path d="M110 98 C100 88, 100 76, 110 66" stroke="rgba(255,255,255,0.7)" strokeWidth="4" strokeLinecap="round" fill="none" />
          <path d="M122 98 C116 88, 116 76, 122 66" stroke="rgba(255,255,255,0.5)" strokeWidth="3" strokeLinecap="round" fill="none" />
        </g>
        <g ref={domeRef}>
          <path
            d="M44 120 C48 72, 74 38, 110 34 C146 38, 172 72, 176 120 Z"
            fill={`url(#clocheGlow-${uid})`}
            stroke="rgba(255,255,255,0.9)"
            strokeWidth="2"
          />
          <circle cx="110" cy="36" r="8" fill="rgba(255,255,255,0.95)" />
        </g>
      </svg>
    </div>
  );
}
