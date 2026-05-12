"use client";

import { useEffect, useRef } from "react";
import lottie from "lottie-web";
import { cn } from "../../../../components/ui/cn";
import panAnimation from "../../../../lottie/pan.json";

/**
 * Pan loader. Only the main bottom green color of the pan body is tinted
 * with the active brand color; the rest of the illustration keeps its original colors.
 */
export default function Pan({ onComplete, durationMs, className }) {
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
    const brandRgb = parseCssColor(brandCss);
    const animationData = brandRgb ? recolorBottomGreen(panAnimation, brandRgb) : panAnimation;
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
        "bg-white",
        originalColorClassName(className),
      )}
      role="presentation"
      aria-hidden
    >
      <div
        ref={animHostRef}
        className="relative h-[min(70vw,360px)] w-[min(70vw,360px)] max-h-[72vh] max-w-[88vw]"
      />
    </div>
  );
}

/**
 * Source pan.json fills its main body with this exact RGB triple
 * ([16/255, 168/255, 113/255] = [0.0627, 0.6588, 0.4431]).
 * Only that fill is replaced; lighter accents and grays stay untouched.
 */
const TARGET_BOTTOM_GREEN = [0.0627, 0.6588, 0.4431];
const COLOR_MATCH_TOLERANCE = 0.005;

function colorsApproxEqual(a, b) {
  if (!Array.isArray(a) || !Array.isArray(b)) return false;
  if (a.length < 3 || b.length < 3) return false;
  for (let i = 0; i < 3; i += 1) {
    if (Math.abs(Number(a[i]) - Number(b[i])) > COLOR_MATCH_TOLERANCE) return false;
  }
  return true;
}

function recolorBottomGreen(baseAnimation, brandRgb) {
  const clone =
    typeof structuredClone === "function"
      ? structuredClone(baseAnimation)
      : JSON.parse(JSON.stringify(baseAnimation));
  const [r, g, b] = brandRgb.map((v) => Math.max(0, Math.min(255, v)) / 255);

  const walk = (node) => {
    if (!node || typeof node !== "object") return;
    const isStaticColorFill =
      (node.ty === "fl" || node.ty === "st") &&
      node.c &&
      typeof node.c === "object" &&
      node.c.a === 0 &&
      Array.isArray(node.c.k);
    if (isStaticColorFill && colorsApproxEqual(node.c.k, TARGET_BOTTOM_GREEN)) {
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
