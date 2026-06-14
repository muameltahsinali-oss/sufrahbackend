"use client";

import Script from "next/script";
import { getLegalDocument } from "../../lib/legal/documents";
import { buildLegalStructuredData } from "../../lib/legal/structuredData";
import { useI18n } from "../../lib/i18n/useI18n";
import { LegalPageShell } from "./LegalPageShell";
import { LegalReadingProgress } from "./LegalReadingProgress";
import { LegalBreadcrumbs } from "./LegalBreadcrumbs";
import { LegalDocumentMeta } from "./LegalDocumentMeta";
import { LegalSection } from "./LegalSection";
import { LegalNavigation } from "./LegalNavigation";
import { LegalTableOfContents } from "./LegalTableOfContents";
import { LegalLanguageSwitcher } from "./LegalLanguageSwitcher";
import { LegalThemeToggle } from "./LegalThemeToggle";

/**
 * @param {object} props
 * @param {import("../../lib/legal/documents").LegalDocSlug} props.slug
 */
export function LegalPageClient({ slug }) {
  const { locale, isAr } = useI18n();
  const doc = getLegalDocument(slug);
  const title = isAr ? doc.title.ar : doc.title.en;
  const description = isAr ? doc.description.ar : doc.description.en;
  const structuredData = buildLegalStructuredData(doc, locale);

  return (
    <LegalPageShell>
      <LegalReadingProgress />

      <Script
        id={`legal-jsonld-${slug}`}
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />

      <div className="legal-page mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <div className="legal-page-header mb-10">
          <LegalBreadcrumbs document={doc} />

          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="max-w-3xl">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand">
                {isAr ? "قانوني" : "Legal"}
              </p>
              <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl lg:text-[2.5rem]">
                {title}
              </h1>
              <p className="mt-4 text-base leading-relaxed text-ash sm:text-lg">{description}</p>
            </div>

            <div className="flex flex-wrap items-center gap-3 print:hidden">
              <LegalThemeToggle />
              <LegalLanguageSwitcher />
            </div>
          </div>

          <div className="mt-8">
            <LegalDocumentMeta document={doc} />
          </div>
        </div>

        <div className="legal-page-grid grid gap-10 lg:grid-cols-[220px_minmax(0,1fr)_200px] xl:grid-cols-[240px_minmax(0,1fr)_220px]">
          <aside className="legal-sidebar-left hidden lg:block print:hidden">
            <div className="sticky top-24">
              <LegalNavigation />
            </div>
          </aside>

          <article className="legal-article min-w-0 max-w-3xl lg:max-w-none">
            <div className="legal-prose space-y-10">
              {doc.sections.map((section) => (
                <LegalSection key={section.id} section={section} locale={locale} />
              ))}
            </div>

            <footer className="legal-article-footer mt-14 border-t border-ink/10 pt-8 text-sm text-ash print:mt-8">
              <p>
                {isAr
                  ? "© شركة منارة للحلول التقنية — طاولة. جميع الحقوق محفوظة."
                  : "© Manarah for Technical Solutions — Tawlah. All rights reserved."}
              </p>
              <p className="mt-2">
                {isAr ? "الاختصاص: جمهورية العراق" : "Jurisdiction: Republic of Iraq"}
              </p>
            </footer>
          </article>

          <aside className="legal-sidebar-right hidden xl:block print:hidden">
            <div className="sticky top-24">
              <LegalTableOfContents document={doc} locale={locale} />
            </div>
          </aside>
        </div>

        <nav className="legal-mobile-nav mt-12 border-t border-ink/10 pt-8 lg:hidden print:hidden" aria-label={isAr ? "تنقل قانوني" : "Legal navigation"}>
          <LegalNavigation />
        </nav>
      </div>
    </LegalPageShell>
  );
}
