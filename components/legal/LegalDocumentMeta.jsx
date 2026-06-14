"use client";

import { LEGAL_DATES, LEGAL_ENTITY } from "../../lib/legal/constants";
import { useI18n } from "../../lib/i18n/useI18n";

function formatLegalDate(iso, locale) {
  try {
    return new Intl.DateTimeFormat(locale === "ar" ? "ar-IQ" : "en-GB", {
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

/**
 * @param {object} props
 * @param {import("../../lib/legal/documents").LegalDocument} props.document
 */
export function LegalDocumentMeta({ document: doc }) {
  const { locale, isAr } = useI18n();
  const effective = formatLegalDate(LEGAL_DATES.effectiveDate, locale);
  const updated = formatLegalDate(LEGAL_DATES.lastUpdated, locale);

  return (
    <div className="legal-doc-meta flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-ink/10 pb-6 text-sm text-ash">
      <span>
        {isAr ? "الشركة:" : "Company:"}{" "}
        <span className="font-medium text-ink">
          {isAr ? LEGAL_ENTITY.companyNameAr : LEGAL_ENTITY.companyNameEn}
        </span>
      </span>
      <span className="hidden sm:inline text-ink/20" aria-hidden="true">
        ·
      </span>
      <span>
        {isAr ? "تاريخ السريان:" : "Effective:"}{" "}
        <time dateTime={LEGAL_DATES.effectiveDate} className="font-medium text-ink">
          {effective}
        </time>
      </span>
      <span className="hidden sm:inline text-ink/20" aria-hidden="true">
        ·
      </span>
      <span>
        {isAr ? "آخر تحديث:" : "Last updated:"}{" "}
        <time dateTime={LEGAL_DATES.lastUpdated} className="font-medium text-ink">
          {updated}
        </time>
      </span>
      <span className="hidden md:inline text-ink/20" aria-hidden="true">
        ·
      </span>
      <span className="hidden md:inline">
        {isAr ? "المنتج:" : "Product:"}{" "}
        <span className="font-medium text-ink">
          {isAr ? LEGAL_ENTITY.productNameAr : LEGAL_ENTITY.productNameEn}
        </span>
      </span>
    </div>
  );
}
