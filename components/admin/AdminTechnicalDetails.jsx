"use client";

import { useI18n } from "../../lib/i18n/useI18n";

/**
 * Collapsible raw JSON for operators (health checks, API payloads).
 * @param {{ data: unknown; defaultOpen?: boolean }} props
 */
export function AdminTechnicalDetails({ data, defaultOpen = false }) {
  const { t } = useI18n();
  if (data === undefined || data === null) return null;

  let text = "";
  try {
    text = typeof data === "string" ? data : JSON.stringify(data, null, 2);
  } catch {
    text = String(data);
  }

  return (
    <details className="rounded-xl border border-black/10 bg-mist/30" open={defaultOpen}>
      <summary className="cursor-pointer select-none px-4 py-3 text-sm font-medium text-graphite hover:text-ink">
        {t("admin.technicalDetails")}
      </summary>
      <pre className="max-h-[320px] overflow-auto border-t border-black/5 p-4 text-xs text-ink">{text}</pre>
    </details>
  );
}
