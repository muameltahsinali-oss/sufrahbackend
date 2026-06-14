"use client";

import Link from "next/link";
import { useI18n } from "../../lib/i18n/useI18n";
import { cn } from "../ui/cn";

/**
 * @param {object} props
 * @param {import("../../lib/legal/documents").LegalDocument} props.document
 */
export function LegalBreadcrumbs({ document: doc }) {
  const { isAr } = useI18n();
  const title = isAr ? doc.shortTitle.ar : doc.shortTitle.en;

  return (
    <nav aria-label={isAr ? "مسار التنقل" : "Breadcrumb"} className="legal-breadcrumbs mb-6">
      <ol className="flex flex-wrap items-center gap-2 text-sm text-ash">
        <li>
          <Link href="/" className="transition-colors hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/35 rounded-sm">
            {isAr ? "الرئيسية" : "Home"}
          </Link>
        </li>
        <li aria-hidden="true" className="text-ink/25">
          /
        </li>
        <li>
          <span className="text-ash">{isAr ? "قانوني" : "Legal"}</span>
        </li>
        <li aria-hidden="true" className="text-ink/25">
          /
        </li>
        <li>
          <span aria-current="page" className="font-medium text-ink">
            {title}
          </span>
        </li>
      </ol>
    </nav>
  );
}
