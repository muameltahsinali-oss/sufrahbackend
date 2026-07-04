"use client";

import { useEffect, useMemo } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

let gsapRegistered = false;

function registerGsap() {
  if (typeof window === "undefined" || gsapRegistered) return;
  gsap.registerPlugin(ScrollTrigger);
  gsapRegistered = true;
}

export function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function resolveMotionConfig(settings) {
  const motionOn = settings?.motion !== "off" && !prefersReducedMotion();
  const speed = String(settings?.animationSpeed || "normal").toLowerCase();
  const multiplier = speed === "fast" ? 0.75 : speed === "slow" ? 1.35 : 1;
  return { motionOn, multiplier, duration: (base) => base * multiplier };
}

export function shouldPlayPizzaIntro({ menuId, motionOn, isBuilder }) {
  if (!motionOn || isBuilder || !menuId) return false;
  if (typeof window === "undefined") return false;
  try {
    return !window.sessionStorage.getItem(`pizza-intro:${menuId}`);
  } catch {
    return true;
  }
}

export function markPizzaIntroPlayed(menuId) {
  if (!menuId || typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(`pizza-intro:${menuId}`, "1");
  } catch {
    /* ignore */
  }
}

function resetRevealTargets(root) {
  if (!root) return;
  const cards = root.querySelectorAll("[data-pizza-card]");
  gsap.set(cards, { clearProps: "all" });
}

function animateSectionCards(section, { duration, stagger = 0.055 }) {
  const cards = section.querySelectorAll("[data-pizza-card]");
  if (!cards.length) return;
  gsap.fromTo(
    cards,
    { opacity: 0, scale: 0.88, y: 14 },
    {
      opacity: 1,
      scale: 1,
      y: 0,
      duration: duration(0.38),
      stagger: Math.min(stagger, 0.08),
      ease: "power2.out",
      overwrite: "auto",
    },
  );
}

function animateSectionTitle(section, { duration }) {
  const title = section.querySelector("[data-pizza-section-title]");
  const flourish = section.querySelector("[data-pizza-flourish-path]");
  if (title) {
    gsap.fromTo(
      title,
      { opacity: 0, y: 12 },
      { opacity: 1, y: 0, duration: duration(0.42), ease: "power2.out" },
    );
  }
  if (flourish) {
    const len = flourish.getTotalLength?.() || 120;
    gsap.fromTo(
      flourish,
      { strokeDasharray: len, strokeDashoffset: len, opacity: 0.4 },
      { strokeDashoffset: 0, opacity: 0.55, duration: duration(0.55), ease: "power2.out" },
    );
  }
}

function animateSectionBlock(section, opts) {
  const cards = section.querySelectorAll("[data-pizza-card]");
  const title = section.querySelector("[data-pizza-section-title]");
  if (!cards.length && !title) {
    gsap.fromTo(
      section,
      { opacity: 0, y: 16 },
      { opacity: 1, y: 0, duration: opts.duration(0.38), ease: "power2.out" },
    );
    return;
  }
  animateSectionTitle(section, opts);
  animateSectionCards(section, opts);
}

export function usePizzaHeroReveal(refs, { motionOn, multiplier, active, introDone }) {
  const duration = useMemo(() => (base) => base * multiplier, [multiplier]);

  useEffect(() => {
    if (!motionOn || !active || !introDone) return undefined;
    registerGsap();

    const { logo, flourishTop, subtitle, title, flourishBottom, search } = refs.current || {};
    const targets = [logo, flourishTop, subtitle, title, flourishBottom, search].filter(Boolean);
    if (!targets.length) return undefined;

    const ctx = gsap.context(() => {
      gsap.set(targets, { opacity: 0, y: 16 });
      if (logo) gsap.set(logo, { scale: 0.9, opacity: 0, y: 0 });

      const tl = gsap.timeline({ defaults: { ease: "power2.out" } });
      if (logo) {
        tl.to(logo, { scale: 1, opacity: 1, duration: duration(0.45), ease: "back.out(1.4)" }, 0);
      }
      if (flourishTop) {
        const path = flourishTop.querySelector("[data-pizza-flourish-path]");
        if (path) {
          const len = path.getTotalLength?.() || 120;
          gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
          tl.to(path, { strokeDashoffset: 0, duration: duration(0.5) }, 0.08);
        }
        tl.to(flourishTop, { opacity: 1, y: 0, duration: duration(0.35) }, 0.08);
      }
      tl.to(subtitle, { opacity: 1, y: 0, duration: duration(0.35) }, 0.16)
        .to(title, { opacity: 1, y: 0, duration: duration(0.42) }, 0.24);
      if (flourishBottom) {
        const path = flourishBottom.querySelector("[data-pizza-flourish-path]");
        if (path) {
          const len = path.getTotalLength?.() || 120;
          gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
          tl.to(path, { strokeDashoffset: 0, duration: duration(0.5) }, 0.3);
        }
        tl.to(flourishBottom, { opacity: 1, y: 0, duration: duration(0.35) }, 0.3);
      }
      if (search) tl.to(search, { opacity: 1, y: 0, duration: duration(0.38) }, 0.38);
    });

    return () => ctx.revert();
  }, [motionOn, active, introDone, duration, refs]);
}

export function usePizzaScrollReveals(scrollRef, { motionOn, multiplier, viewKey }) {
  const duration = useMemo(() => (base) => base * multiplier, [multiplier]);

  useEffect(() => {
    if (!motionOn || viewKey === "off") return undefined;
    registerGsap();
    const scroller = scrollRef.current;
    if (!scroller) return undefined;

    const ctx = gsap.context(() => {
      const sections = scroller.querySelectorAll("[data-pizza-section]");
      sections.forEach((section) => {
        const cards = section.querySelectorAll("[data-pizza-card]");
        const title = section.querySelector("[data-pizza-section-title]");
        const flourish = section.querySelector("[data-pizza-flourish-path]");

        if (cards.length) {
          gsap.set(cards, { opacity: 0, scale: 0.88, y: 14 });
        }
        if (title) gsap.set(title, { opacity: 0, y: 12 });
        if (flourish) {
          const len = flourish.getTotalLength?.() || 120;
          gsap.set(flourish, { strokeDasharray: len, strokeDashoffset: len, opacity: 0.4 });
        }

        ScrollTrigger.create({
          trigger: section,
          scroller,
          start: "top 88%",
          once: true,
          onEnter: () => animateSectionBlock(section, { duration }),
        });
      });
      requestAnimationFrame(() => ScrollTrigger.refresh());
    }, scroller);

    return () => {
      ctx.revert();
      ScrollTrigger.getAll().forEach((st) => {
        if (st.scroller === scroller) st.kill();
      });
    };
  }, [motionOn, viewKey, duration, scrollRef]);
}

export function usePizzaMountReveal(scrollRef, { motionOn, multiplier, viewKey, selector = "[data-pizza-mount-section]" }) {
  const duration = useMemo(() => (base) => base * multiplier, [multiplier]);

  useEffect(() => {
    if (!motionOn || viewKey === "off") return undefined;
    registerGsap();
    const root = scrollRef.current;
    if (!root) return undefined;

    const ctx = gsap.context(() => {
      const section = root.querySelector(selector);
      if (!section) return;
      resetRevealTargets(section);
      const cards = section.querySelectorAll("[data-pizza-card]");
      const title = section.querySelector("[data-pizza-section-title]");
      const flourish = section.querySelector("[data-pizza-flourish-path]");
      if (cards.length) gsap.set(cards, { opacity: 0, scale: 0.88, y: 14 });
      if (title) gsap.set(title, { opacity: 0, y: 12 });
      if (flourish) {
        const len = flourish.getTotalLength?.() || 120;
        gsap.set(flourish, { strokeDasharray: len, strokeDashoffset: len, opacity: 0.4 });
      }
      animateSectionBlock(section, { duration });
    }, root);

    return () => ctx.revert();
  }, [motionOn, viewKey, duration, scrollRef, selector]);
}

export function usePizzaOverlayReveal(containerRef, { motionOn, multiplier, active, imageSelector, lineSelector }) {
  const duration = useMemo(() => (base) => base * multiplier, [multiplier]);

  useEffect(() => {
    if (!motionOn || !active) return undefined;
    registerGsap();
    const root = containerRef.current;
    if (!root) return undefined;

    const ctx = gsap.context(() => {
      const image = imageSelector ? root.querySelector(imageSelector) : null;
      const lines = lineSelector ? root.querySelectorAll(lineSelector) : [];

      if (image) {
        gsap.fromTo(
          image,
          { scale: 0.85, opacity: 0 },
          { scale: 1, opacity: 1, duration: duration(0.45), ease: "back.out(1.3)" },
        );
      }
      if (lines.length) {
        gsap.fromTo(
          lines,
          { opacity: 0, y: 18 },
          { opacity: 1, y: 0, duration: duration(0.34), stagger: 0.06, ease: "power2.out" },
        );
      }
    }, root);

    return () => ctx.revert();
  }, [motionOn, active, duration, containerRef, imageSelector, lineSelector]);
}
