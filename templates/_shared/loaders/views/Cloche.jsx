"use client";

import { useId, useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { cn } from "../../../../components/ui/cn";

/**
 * Full-viewport “clay cloche” loader — same motion language as the legacy clay-reveal hero overlay,
 * but runs in PageLoaderHost so any template can use loader id `cloche`.
 */
export default function Cloche({ onComplete, durationMs, intensity: _intensity, variant: _variant, className }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const domeBodyId = `cloche-dome-${uid}`;
  const domeShineId = `cloche-shine-${uid}`;
  const plateGlowId = `cloche-plate-${uid}`;

  const rootRef = useRef(null);
  const overlayRef = useRef(null);
  const domeRef = useRef(null);
  const steamRef = useRef(null);
  const plateRef = useRef(null);

  useLayoutEffect(() => {
    const ms = Math.max(220, Number(durationMs) || 1100);
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const t = window.setTimeout(() => onComplete?.(), 80);
      return () => window.clearTimeout(t);
    }

    const root = rootRef.current;
    const overlay = overlayRef.current;
    const dome = domeRef.current;
    const steamGroup = steamRef.current;
    const plate = plateRef.current;
    if (!root || !overlay || !dome) {
      onComplete?.();
      return undefined;
    }

    const dur = Math.min(2.4, Math.max(0.85, ms / 820));
    const steamPaths = steamGroup ? Array.from(steamGroup.querySelectorAll(".cr-steam")) : [];
    const steamBlur = steamGroup ? steamGroup.querySelector(".cr-steam-blur") : null;
    const shine = dome ? dome.querySelector(".cr-dome-shine") : null;
    const shine2 = dome ? dome.querySelector(".cr-dome-shine2") : null;
    const plateGlow = dome ? dome.querySelector(".cr-plate-glow") : null;

    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      onComplete?.();
    };

    const ctx = gsap.context(() => {
      gsap.set(overlay, { opacity: 1, willChange: "opacity" });
      gsap.set(dome, {
        yPercent: 0,
        rotation: 0,
        scale: 1,
        opacity: 1,
        transformOrigin: "50% 100%",
        willChange: "transform, opacity",
      });
      if (plate) {
        gsap.set(plate, {
          yPercent: 0,
          scale: 1,
          opacity: 1,
          transformOrigin: "50% 50%",
          willChange: "transform, opacity",
        });
      }
      if (steamPaths.length > 0) {
        gsap.set(steamPaths, {
          opacity: 0,
          yPercent: 0,
          strokeDasharray: 160,
          strokeDashoffset: 160,
          willChange: "transform, opacity",
        });
      }
      if (steamBlur) gsap.set(steamBlur, { opacity: 0, scale: 0.98, willChange: "transform, opacity" });
      if (shine) gsap.set(shine, { opacity: 0, xPercent: -22, willChange: "transform, opacity" });
      if (shine2) gsap.set(shine2, { opacity: 0, xPercent: -26, willChange: "transform, opacity" });
      if (plateGlow) gsap.set(plateGlow, { opacity: 0, scale: 0.98, willChange: "transform, opacity" });

      const tl = gsap.timeline({ onComplete: finish });

      tl.to(dome, { yPercent: -4, rotation: 1.7, duration: 0.16, ease: "power2.out" }, 0);
      tl.to(dome, { rotation: 0.6, duration: 0.14, ease: "power2.out" }, 0.16);
      tl.to(dome, { rotation: 1.1, duration: 0.12, ease: "power2.out" }, 0.3);
      if (plateGlow) tl.to(plateGlow, { opacity: 0.35, scale: 1, duration: 0.22, ease: "power2.out" }, 0.06);
      if (plate) tl.to(plate, { yPercent: 5, duration: 0.18, ease: "power2.out" }, 0.06);

      if (steamPaths.length > 0 && steamBlur) {
        tl.to(steamBlur, { opacity: 0.22, scale: 1, duration: 0.25, ease: "power2.out" }, 0.06);
        tl.to(steamPaths, { opacity: 0.6, duration: 0.22, stagger: 0.05, ease: "power2.out" }, 0.08);
        tl.to(steamPaths, { strokeDashoffset: 0, duration: 0.55, stagger: 0.06, ease: "power2.out" }, 0.1);
        tl.to(
          steamPaths,
          { yPercent: -130, opacity: 0, duration: dur * 0.92, stagger: 0.06, ease: "power2.out" },
          0.22,
        );
        if (steamBlur) tl.to(steamBlur, { opacity: 0, duration: 0.55, ease: "power2.out" }, 0.55);
      }

      tl.to(
        dome,
        { yPercent: -142, rotation: -2.4, scale: 1.05, opacity: 0, duration: dur, ease: "power3.inOut" },
        0.22,
      );
      if (plate) {
        tl.to(
          plate,
          { yPercent: 34, scale: 0.995, opacity: 0.98, duration: dur * 0.85, ease: "power3.inOut" },
          0.24,
        );
      }
      if (shine) tl.to(shine, { opacity: 0.95, xPercent: 28, duration: dur * 0.65, ease: "power2.out" }, 0.18);
      if (shine2) tl.to(shine2, { opacity: 0.65, xPercent: 34, duration: dur * 0.7, ease: "power2.out" }, 0.22);
      const shineEnd = [shine, shine2].filter(Boolean);
      if (shineEnd.length) {
        tl.to(shineEnd, { opacity: 0, duration: 0.25, ease: "power2.out" }, dur * 0.7);
      }

      tl.to(overlay, { opacity: 0, duration: 0.36, ease: "power2.out" }, dur * 0.62);
    }, root);

    const safety = window.setTimeout(finish, Math.min(5200, ms + 3200));

    return () => {
      window.clearTimeout(safety);
      ctx.revert();
    };
  }, [durationMs, onComplete]);

  return (
    <div
      ref={rootRef}
      className={cn(
        "pointer-events-none fixed inset-0 z-[200] flex items-center justify-center bg-[rgb(245,245,245)]/97",
        className,
      )}
      role="presentation"
      aria-hidden
    >
      <div ref={overlayRef} className="absolute inset-0 overflow-hidden">
        <div
          className="cr-steam-blur absolute left-1/2 top-1/2 h-24 w-48 -translate-x-1/2 -translate-y-[82%] rounded-full blur-[14px]"
          style={{
            background: "radial-gradient(closest-side, rgba(0,0,0,0.16), rgba(0,0,0,0.0))",
          }}
        />

        <svg
          ref={steamRef}
          viewBox="0 0 200 140"
          className="absolute left-1/2 top-1/2 h-44 w-60 -translate-x-1/2 -translate-y-[58%]"
          preserveAspectRatio="xMidYMid meet"
        >
          <g className="cr-steam-blur" opacity="0">
            <path d="M85 80 Q80 60 90 45 Q100 30 92 14" fill="none" stroke="rgba(0,0,0,0.16)" strokeWidth="8" strokeLinecap="round" />
            <path d="M110 84 Q116 64 108 50 Q100 34 110 20" fill="none" stroke="rgba(0,0,0,0.12)" strokeWidth="8" strokeLinecap="round" />
            <path d="M122 88 Q128 70 122 56 Q118 42 124 28" fill="none" stroke="rgba(0,0,0,0.10)" strokeWidth="8" strokeLinecap="round" />
          </g>
          <path
            className="cr-steam"
            d="M85 80 Q80 60 90 45 Q100 30 92 14"
            fill="none"
            stroke="rgba(0,0,0,0.18)"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            className="cr-steam"
            d="M110 84 Q116 64 108 50 Q100 34 110 20"
            fill="none"
            stroke="rgba(0,0,0,0.14)"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            className="cr-steam"
            d="M122 88 Q128 70 122 56 Q118 42 124 28"
            fill="none"
            stroke="rgba(0,0,0,0.12)"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>

        <svg
          ref={domeRef}
          viewBox="0 0 200 140"
          className="absolute left-1/2 top-1/2 h-44 w-60 -translate-x-1/2 -translate-y-[42%] drop-shadow-[0_14px_36px_rgba(0,0,0,0.2)]"
          preserveAspectRatio="xMidYMid meet"
        >
          <defs>
            <linearGradient id={domeBodyId} x1="0" x2="1" y1="0" y2="1">
              <stop offset="0" stopColor="#f8fafc" />
              <stop offset="0.5" stopColor="#d1d8e2" />
              <stop offset="1" stopColor="#8b939f" />
            </linearGradient>
            <radialGradient id={domeShineId} cx="35%" cy="20%" r="55%">
              <stop offset="0" stopColor="rgba(255,255,255,0.85)" />
              <stop offset="1" stopColor="rgba(255,255,255,0)" />
            </radialGradient>
            <radialGradient id={plateGlowId} cx="50%" cy="45%" r="60%">
              <stop offset="0" stopColor="rgba(255,255,255,0.85)" />
              <stop offset="1" stopColor="rgba(255,255,255,0)" />
            </radialGradient>
          </defs>
          <ellipse cx="100" cy="124" rx="80" ry="6" fill="rgba(0,0,0,0.14)" />
          <g ref={plateRef}>
            <ellipse cx="100" cy="118" rx="78" ry="8" fill="#e5e7eb" />
            <ellipse cx="100" cy="116" rx="74" ry="6" fill="#f3f4f6" />
            <ellipse className="cr-plate-glow" cx="100" cy="116" rx="66" ry="18" fill={`url(#${plateGlowId})`} opacity="0" />
          </g>
          <path d="M30 116 Q30 40 100 40 Q170 40 170 116 Z" fill={`url(#${domeBodyId})`} />
          <ellipse cx="100" cy="108" rx="56" ry="5" fill="rgba(255,255,255,0.12)" />
          <rect x="28" y="112" width="144" height="6" rx="3" fill="#a8b0bc" />
          <circle cx="100" cy="36" r="6" fill="#9aa1ad" />
          <rect x="98" y="36" width="4" height="6" fill="#9aa1ad" />
          <path
            className="cr-dome-shine"
            d="M40 76 Q70 30 130 38"
            fill="none"
            stroke={`url(#${domeShineId})`}
            strokeWidth="22"
            strokeLinecap="round"
          />
          <path
            className="cr-dome-shine2"
            d="M46 86 Q78 38 134 46"
            fill="none"
            stroke="rgba(255,255,255,0.35)"
            strokeWidth="10"
            strokeLinecap="round"
            opacity="0"
          />
        </svg>
      </div>
    </div>
  );
}
