"use client";

import { useCallback, useState } from "react";
import { useI18n } from "../../lib/i18n/useI18n";
import { cn } from "../ui/cn";

/**
 * @param {object} props
 * @param {string} props.sectionId
 * @param {string} [props.className]
 */
export function LegalCopyLink({ sectionId, className }) {
  const { isAr } = useI18n();
  const [copied, setCopied] = useState(false);

  const copy = useCallback(async () => {
    const url = `${window.location.origin}${window.location.pathname}#${sectionId}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* fallback silent */
    }
  }, [sectionId]);

  return (
    <button
      type="button"
      onClick={copy}
      className={cn(
        "legal-copy-link inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs text-ash opacity-0 transition-all duration-200",
        "hover:bg-mist hover:text-ink focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/35",
        "group-hover:opacity-100 group-focus-within:opacity-100 print:hidden",
        copied && "opacity-100 text-brand",
        className,
      )}
      aria-label={isAr ? "نسخ رابط القسم" : "Copy section link"}
    >
      {copied ? (isAr ? "تم النسخ" : "Copied") : isAr ? "نسخ الرابط" : "Copy link"}
    </button>
  );
}
