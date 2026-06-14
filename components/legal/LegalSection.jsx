"use client";

import { cn } from "../ui/cn";
import { LegalCopyLink } from "./LegalCopyLink";

/**
 * @param {object} props
 * @param {import("../../lib/legal/documents").LegalSection} props.section
 * @param {"ar" | "en"} props.locale
 * @param {number} [props.level]
 */
export function LegalSection({ section, locale, level = 2 }) {
  const isAr = locale === "ar";
  const title = isAr ? section.title.ar : section.title.en;
  const Heading = level === 3 ? "h3" : "h2";
  const headingClass =
    level === 3
      ? "legal-heading-sub scroll-mt-28 text-base font-semibold text-ink"
      : "legal-heading scroll-mt-28 font-display text-xl font-semibold tracking-tight text-ink sm:text-2xl";

  return (
    <section id={section.id} className="legal-section group" aria-labelledby={`${section.id}-title`}>
      <div className="flex items-start justify-between gap-3">
        <Heading id={`${section.id}-title`} className={headingClass}>
          {title}
        </Heading>
        {level === 2 && <LegalCopyLink sectionId={section.id} />}
      </div>

      {section.paragraphs?.map((p, i) => (
        <p key={`p-${i}`} className="legal-paragraph mt-4 whitespace-pre-line text-ash leading-relaxed">
          {isAr ? p.ar : p.en}
        </p>
      ))}

      {section.list?.length > 0 && (
        <ul className="legal-list mt-4 space-y-2 text-ash">
          {section.list.map((item, i) => (
            <li key={`li-${i}`} className="legal-list-item relative ps-5 leading-relaxed">
              {isAr ? item.ar : item.en}
            </li>
          ))}
        </ul>
      )}

      {section.subsections?.map((sub) => (
        <div key={sub.id} className={cn("mt-6", level === 2 && "ps-0 sm:ps-2")}>
          <LegalSection section={sub} locale={locale} level={3} />
        </div>
      ))}
    </section>
  );
}
