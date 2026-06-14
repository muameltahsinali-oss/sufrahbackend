import { LEGAL_CONTACT, LEGAL_DATES, LEGAL_ENTITY } from "./constants";
import { getLegalDocument } from "./documents";

const BASE_URL = LEGAL_ENTITY.website;

/**
 * @param {import("./documents").LegalDocSlug} slug
 */
export function buildLegalMetadata(slug) {
  const doc = getLegalDocument(slug);
  const path = doc.path;
  const url = `${BASE_URL}${path}`;

  const titleAr = `${doc.title.ar} — ${LEGAL_ENTITY.productNameAr}`;
  const titleEn = `${doc.title.en} — ${LEGAL_ENTITY.productNameEn}`;
  const descAr = doc.description.ar;
  const descEn = doc.description.en;

  return {
    title: titleEn,
    description: descEn,
    alternates: {
      canonical: url,
    },
    openGraph: {
      type: "website",
      url,
      siteName: LEGAL_ENTITY.productNameEn,
      title: titleEn,
      description: descEn,
      locale: "ar_IQ",
      alternateLocale: ["en_US"],
    },
    twitter: {
      card: "summary",
      title: titleEn,
      description: descEn,
    },
    other: {
      "og:title:ar": titleAr,
      "og:description:ar": descAr,
      "legal:doc-type": slug,
      "legal:effective-date": LEGAL_DATES.effectiveDate,
      "legal:last-updated": LEGAL_DATES.lastUpdated,
      "legal:contact": LEGAL_CONTACT.legalEmail,
    },
  };
}
