"use client";

import { cn } from "../ui/cn";
import { useI18n } from "../../lib/i18n/useI18n";

const LOCALE_LABEL_KEYS = { en: "lang.en", ar: "lang.ar", ku: "lang.ku" };

/**
 * Read-only primary-locale reference while editing a translation tab.
 * @param {{ primaryLocale: string, name?: string, description?: string, contents?: string, showDescription?: boolean, showContents?: boolean, className?: string }} props
 */
export default function TranslationReferencePanel({
  primaryLocale,
  name = "",
  description = "",
  contents = "",
  showDescription = true,
  showContents = true,
  className,
}) {
  const { t } = useI18n();
  const label = t(LOCALE_LABEL_KEYS[primaryLocale] || "lang.ar");

  return (
    <div className={cn("rounded-xl border border-sky-200/80 bg-sky-50/60 px-3 py-2.5 text-xs text-sky-950", className)}>
      <div className="mb-2 font-semibold text-sky-900">{t("translation.reference.title", { locale: label })}</div>
      <dl className="space-y-1.5">
        <div>
          <dt className="font-medium text-sky-800/80">{t("translation.reference.name")}</dt>
          <dd className="mt-0.5 whitespace-pre-wrap text-sky-950">{name.trim() || "—"}</dd>
        </div>
        {showDescription ? (
          <div>
            <dt className="font-medium text-sky-800/80">{t("translation.reference.description")}</dt>
            <dd className="mt-0.5 whitespace-pre-wrap text-sky-950">{description.trim() || "—"}</dd>
          </div>
        ) : null}
        {showContents ? (
          <div>
            <dt className="font-medium text-sky-800/80">{t("translation.reference.contents")}</dt>
            <dd className="mt-0.5 whitespace-pre-wrap text-sky-950">{contents.trim() || "—"}</dd>
          </div>
        ) : null}
      </dl>
    </div>
  );
}
