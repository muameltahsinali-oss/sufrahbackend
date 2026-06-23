"use client";

import { useEffect, useMemo, useState } from "react";
import { cn } from "../ui/cn";

/**
 * Flatten sections for TOC (including subsections).
 * @param {import("../../lib/legal/documents").LegalSection[]} sections
 * @param {"ar" | "en"} locale
 */
function flattenSections(sections, locale) {
  const isAr = locale === "ar";
  /** @type {{ id: string; title: string; depth: number }[]} */
  const items = [];
  for (const section of sections) {
    items.push({ id: section.id, title: isAr ? section.title.ar : section.title.en, depth: 1 });
    if (section.subsections) {
      for (const sub of section.subsections) {
        items.push({ id: sub.id, title: isAr ? sub.title.ar : sub.title.en, depth: 2 });
      }
    }
  }
  return items;
}

/**
 * @param {object} props
 * @param {import("../../lib/legal/documents").LegalDocument} props.document
 * @param {"ar" | "en"} props.locale
 */
export function LegalTableOfContents({ document: doc, locale }) {
  const isAr = locale === "ar";
  const items = flattenSections(doc.sections, locale);
  const itemIds = useMemo(() => items.map((i) => i.id).join(","), [items]);
  const [activeId, setActiveId] = useState(items[0]?.id ?? "");

  useEffect(() => {
    const elements = itemIds
      .split(",")
      .filter(Boolean)
      .map((id) => document.getElementById(id))
      .filter(Boolean);
    if (!elements.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target?.id) setActiveId(visible[0].target.id);
      },
      { rootMargin: "-20% 0px -60% 0px", threshold: 0 },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [doc.slug, locale, itemIds]);

  return (
    <nav aria-label={isAr ? "جدول المحتويات" : "Table of contents"} className="legal-toc">
      <p className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-ash">
        {isAr ? "في هذه الصفحة" : "On this page"}
      </p>
      <ul className="space-y-0.5 border-s border-ink/10 ps-3">
        {items.map((item) => (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              className={cn(
                "block border-s-2 py-1.5 text-sm transition-colors duration-200 -ms-px ps-3",
                item.depth === 2 && "ps-5 text-xs",
                activeId === item.id
                  ? "border-brand font-medium text-brand"
                  : "border-transparent text-ash hover:border-ink/20 hover:text-ink",
              )}
            >
              {item.title.replace(/^\d+(\.\d+)*\.\s*/, "")}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
