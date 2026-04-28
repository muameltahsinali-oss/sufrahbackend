"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Lightweight scroll spy: tracks which category section is currently in view.
 * Returns refMap (Map<id, HTMLElement>) and active category id.
 */
export function useScrollSpy(ids, options = {}) {
  const { offset = 120 } = options;
  const sectionRefs = useRef(new Map());
  const [activeId, setActiveId] = useState(() => String(ids?.[0] ?? ""));

  useEffect(() => {
    if (!Array.isArray(ids) || ids.length === 0) return undefined;
    function handleScroll() {
      let bestId = String(ids[0]);
      let bestTop = -Infinity;
      for (const id of ids) {
        const el = sectionRefs.current.get(String(id));
        if (!el) continue;
        const top = el.getBoundingClientRect().top - offset;
        if (top <= 0 && top > bestTop) {
          bestTop = top;
          bestId = String(id);
        }
      }
      setActiveId((prev) => (prev === bestId ? prev : bestId));
    }
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [ids, offset]);

  function scrollTo(id) {
    const el = sectionRefs.current.get(String(id));
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      setActiveId(String(id));
    }
  }

  return { sectionRefs, activeId, scrollTo };
}
