"use client";

import { useLayoutEffect, useRef } from "react";
import { gsap, ScrollTrigger, registerLandingGsap } from "../../lib/landing/gsapClient";
import { cn } from "../ui/cn";

export function Reveal({
  children,
  className,
  delay = 0,
  duration = 0.5,
  y = 24,
  ease = "power2.out",
  as: Tag = "div",
}) {
  const ref = useRef(null);

  useLayoutEffect(() => {
    registerLandingGsap();
    const el = ref.current;
    if (!el) return;

    const reduced = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      gsap.set(el, { opacity: 1, y: 0, clearProps: "transform" });
      return;
    }

    gsap.set(el, { opacity: 0, y });

    const ctx = gsap.context(() => {
      gsap.to(el, {
        opacity: 1,
        y: 0,
        duration,
        ease,
        delay: delay / 1000,
        scrollTrigger: {
          trigger: el,
          start: "top 80%",
          toggleActions: "play none none none",
        },
      });
    }, el);

    return () => ctx.revert();
  }, [delay, duration, y, ease]);

  return (
    <Tag ref={ref} className={cn("will-change-transform", className)}>
      {children}
    </Tag>
  );
}
