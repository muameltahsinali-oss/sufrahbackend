import { LEGAL_CONTACT, LEGAL_DATES, LEGAL_ENTITY } from "./constants";

/**
 * @param {import("./documents").LegalDocument} doc
 * @param {"ar" | "en"} locale
 */
export function buildLegalStructuredData(doc, locale = "ar") {
  const isAr = locale === "ar";
  const base = LEGAL_ENTITY.website;
  const url = `${base}${doc.path}`;

  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${url}#webpage`,
    url,
    name: isAr ? doc.title.ar : doc.title.en,
    description: isAr ? doc.description.ar : doc.description.en,
    inLanguage: isAr ? "ar-IQ" : "en-US",
    datePublished: LEGAL_DATES.effectiveDate,
    dateModified: LEGAL_DATES.lastUpdated,
    isPartOf: {
      "@type": "WebSite",
      name: isAr ? LEGAL_ENTITY.productNameAr : LEGAL_ENTITY.productNameEn,
      url: base,
    },
    publisher: {
      "@type": "Organization",
      name: isAr ? LEGAL_ENTITY.companyNameAr : LEGAL_ENTITY.companyNameEn,
      url: base,
      email: LEGAL_CONTACT.legalEmail,
    },
    breadcrumb: {
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: isAr ? "الرئيسية" : "Home",
          item: base,
        },
        {
          "@type": "ListItem",
          position: 2,
          name: isAr ? doc.shortTitle.ar : doc.shortTitle.en,
          item: url,
        },
      ],
    },
  };
}
