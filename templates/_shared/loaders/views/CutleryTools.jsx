"use client";

import { useEffect, useRef } from "react";
import lottie from "lottie-web";
import { cn } from "../../../../components/ui/cn";
import preloaderAnimation from "../../../../lottie/Preloader.json";

/** Cutlery (fork & spoon) Lottie loader, tinted to the brand color. */
export default function CutleryTools({ onComplete, durationMs, className }) {
  const rootRef = useRef(null);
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
    const root = rootRef.current;
    const brandCss = root
      ? window.getComputedStyle(root).getPropertyValue("--safrah-primary").trim()
      : "";
    const brandRgb = parseCssColor(brandCss) || [239, 150, 61];
    const animationData = recolorLottieToBrand(preloaderAnimation, brandRgb);
    const anim = host
      ? lottie.loadAnimation({
          container: host,
          renderer: "svg",
          loop: true,
          autoplay: true,
          animationData,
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
      ref={rootRef}
      className={cn(
        "pointer-events-none fixed inset-0 z-[200] flex items-center justify-center",
        "bg-gradient-to-b from-zinc-950 via-zinc-900 to-black",
        className,
      )}
      role="presentation"
      aria-hidden
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-90"
        style={{
          background:
            "radial-gradient(ellipse 55% 45% at 50% 50%, color-mix(in oklab, var(--safrah-primary) 35%, transparent) 0%, transparent 70%)",
        }}
      />
      <div
        ref={animHostRef}
        className="relative z-[1] h-[min(60vw,300px)] w-[min(60vw,300px)] max-h-[68vh] max-w-[80vw]"
      />
    </div>
  );
}

function parseCssColor(input) {
  const value = String(input || "").trim().toLowerCase();
  if (!value) return null;
  if (value.startsWith("#")) {
    const hex = value.slice(1);
    if (hex.length === 3) {
      const r = Number.parseInt(hex[0] + hex[0], 16);
      const g = Number.parseInt(hex[1] + hex[1], 16);
      const b = Number.parseInt(hex[2] + hex[2], 16);
      return [r, g, b];
    }
    if (hex.length === 6) {
      const r = Number.parseInt(hex.slice(0, 2), 16);
      const g = Number.parseInt(hex.slice(2, 4), 16);
      const b = Number.parseInt(hex.slice(4, 6), 16);
      return [r, g, b];
    }
    return null;
  }
  const rgb = value.match(/^rgba?\(([^)]+)\)$/);
  if (!rgb) return null;
  const parts = rgb[1].split(",").map((p) => Number.parseFloat(p.trim()));
  if (parts.length < 3 || parts.slice(0, 3).some((n) => !Number.isFinite(n))) return null;
  return parts.slice(0, 3).map((n) => Math.max(0, Math.min(255, Math.round(n))));
}

function recolorLottieToBrand(baseAnimation, brandRgb) {
  const clone =
    typeof structuredClone === "function"
      ? structuredClone(baseAnimation)
      : JSON.parse(JSON.stringify(baseAnimation));
  const [r, g, b] = brandRgb.map((v) => Math.max(0, Math.min(255, v)) / 255);

  const walk = (node) => {
    if (!node || typeof node !== "object") return;
    const isColorNode =
      (node.ty === "fl" || node.ty === "st") &&
      node.c &&
      typeof node.c === "object" &&
      node.c.a === 0 &&
      Array.isArray(node.c.k) &&
      node.c.k.length >= 3 &&
      typeof node.c.k[0] === "number";
    if (isColorNode) {
      if (node.c.k.length >= 4) {
        node.c.k = [r, g, b, node.c.k[3]];
      } else {
        node.c.k = [r, g, b];
      }
    }
    if (Array.isArray(node)) {
      node.forEach(walk);
      return;
    }
    Object.values(node).forEach(walk);
  };
  walk(clone);
  return clone;
}
