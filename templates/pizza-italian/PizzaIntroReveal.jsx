"use client";

import { useId, useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { resolveAssetUrl } from "../../lib/api/assetUrl";
import { markPizzaIntroPlayed, prefersReducedMotion } from "./usePizzaMotion";

const CREAM = "#F9F4EC";
const FOREST = "#1B4332";

function IntroFlourish({ className, flip, color = FOREST, pathRef }) {
  return (
    <svg viewBox="0 0 120 24" className={className} style={flip ? { transform: "scaleX(-1)" } : undefined} aria-hidden>
      <path
        ref={pathRef}
        data-pizza-flourish-path
        d="M2 12c8-10 18-10 26 0s18 10 26 0 18-10 26 0 18 10 26 0"
        fill="none"
        stroke={color}
        strokeWidth="1.2"
        opacity="0.55"
      />
      <path d="M58 12c-3-4-7-4-10 0 3 4 7 4 10 0" fill="none" stroke={color} strokeWidth="1" opacity="0.7" />
    </svg>
  );
}

export default function PizzaIntroReveal({
  active = false,
  menuId,
  logoUrl,
  menuLabel,
  menuTitle,
  green = FOREST,
  multiplier = 1,
  onDone,
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const rootRef = useRef(null);
  const curtainRef = useRef(null);
  const accentRef = useRef(null);
  const logoRef = useRef(null);
  const flourishRef = useRef(null);
  const subtitleRef = useRef(null);
  const titleRef = useRef(null);

  useLayoutEffect(() => {
    if (!active) {
      onDone?.();
      return undefined;
    }

    if (prefersReducedMotion()) {
      markPizzaIntroPlayed(menuId);
      onDone?.();
      return undefined;
    }

    const root = rootRef.current;
    const curtain = curtainRef.current;
    const accent = accentRef.current;
    const logo = logoRef.current;
    const flourishPath = flourishRef.current;
    const subtitle = subtitleRef.current;
    const title = titleRef.current;
    if (!root || !curtain) {
      onDone?.();
      return undefined;
    }

    const duration = (base) => base * multiplier;
    const timeline = gsap.timeline({
      defaults: { ease: "power2.out" },
      onComplete: () => {
        markPizzaIntroPlayed(menuId);
        onDone?.();
      },
    });

    gsap.set(curtain, { transformOrigin: "50% 0%" });
    if (logo) gsap.set(logo, { scale: 0.55, opacity: 0 });
    if (subtitle) gsap.set(subtitle, { opacity: 0, y: 14 });
    if (title) gsap.set(title, { opacity: 0, y: 18 });
    if (flourishPath) {
      const len = flourishPath.getTotalLength?.() || 120;
      gsap.set(flourishPath, { strokeDasharray: len, strokeDashoffset: len, opacity: 0.35 });
    }

    timeline
      .fromTo(curtain, { scaleY: 1 }, { scaleY: 0, duration: duration(0.55), ease: "power3.inOut" }, 0.05)
      .fromTo(accent, { scaleX: 0 }, { scaleX: 1, duration: duration(0.4), ease: "power2.out" }, 0.12);

    if (logo) {
      timeline.to(logo, { scale: 1, opacity: 1, duration: duration(0.55), ease: "back.out(1.5)" }, 0.22);
    }
    if (flourishPath) {
      timeline.to(flourishPath, { strokeDashoffset: 0, opacity: 0.55, duration: duration(0.55) }, 0.34);
    }
    if (subtitle) {
      timeline.to(subtitle, { opacity: 1, y: 0, duration: duration(0.35) }, 0.42);
    }
    if (title) {
      timeline.to(title, { opacity: 1, y: 0, duration: duration(0.42) }, 0.5);
    }
    timeline.to(root, { opacity: 0, duration: duration(0.28), ease: "power2.in" }, ">+0.18");

    return () => timeline.kill();
  }, [active, menuId, multiplier, onDone]);

  if (!active) return null;

  return (
    <div
      ref={rootRef}
      className="pointer-events-none absolute inset-0 z-40 flex flex-col items-center justify-center px-8"
      style={{ backgroundColor: CREAM, color: FOREST }}
      aria-hidden
    >
      <div
        ref={curtainRef}
        className="absolute inset-0"
        style={{ backgroundColor: CREAM, transformOrigin: "50% 0%" }}
      />
      <div
        ref={accentRef}
        className="absolute left-0 right-0 top-0 h-1 origin-left"
        style={{ backgroundColor: green, transform: "scaleX(0)" }}
      />

      <div className="relative z-10 flex flex-col items-center text-center">
        {logoUrl ? (
          <div
            ref={logoRef}
            className="mb-5 flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-4 shadow-lg"
            style={{ borderColor: "#fff", backgroundColor: "#fff" }}
          >
            <img src={resolveAssetUrl(logoUrl)} alt="" className="h-full w-full object-cover" />
          </div>
        ) : (
          <div
            ref={logoRef}
            className="mb-5 flex h-24 w-24 items-center justify-center rounded-full border-4 text-5xl shadow-lg"
            style={{ borderColor: "#fff", backgroundColor: "#fff" }}
          >
            🍕
          </div>
        )}

        <IntroFlourish className="h-5 w-40" color={green} pathRef={flourishRef} />

        <p ref={subtitleRef} className="mt-4 text-[10px] font-bold uppercase tracking-[0.28em] opacity-75">
          {menuLabel}
        </p>
        <h2 ref={titleRef} className="mt-2 font-serif text-3xl font-semibold uppercase tracking-[0.08em]" style={{ color: green }}>
          {menuTitle}
        </h2>
      </div>

      <span id={`pizza-intro-${uid}`} className="sr-only">Loading menu</span>
    </div>
  );
}
