"use client";

import Link from "next/link";
import { useI18n } from "../../lib/i18n/useI18n";
import { LanguageToggle } from "../ui/LanguageToggle";
import { AdminTaskModeToggle } from "./AdminTaskModeToggle";

/**
 * Sticky actions for platform admin: locale, task mode, back to restaurant dashboard, logout.
 */
export function AdminTopBar() {
  const { t } = useI18n();

  return (
    <header className="sticky top-0 z-50 border-b border-black/5 bg-paper/95 backdrop-blur">
      <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-2 px-4 py-2.5 lg:px-6">
        <div className="flex flex-wrap items-center gap-2">
          <LanguageToggle variant="segmented" className="shrink-0" />
          <AdminTaskModeToggle />
        </div>
        <div className="flex flex-wrap items-center justify-end gap-2">
          <Link
            href="/dashboard"
            className="inline-flex min-h-10 items-center rounded-xl border border-black/10 bg-white px-3 text-sm font-medium text-ink shadow-sm hover:bg-mist"
          >
            {t("admin.bar.restaurantDashboard")}
          </Link>
          <Link
            href="/auth/logout"
            className="inline-flex min-h-10 items-center rounded-xl border border-black/10 bg-white px-3 text-sm font-medium text-graphite hover:bg-mist hover:text-ink"
          >
            {t("admin.bar.logout")}
          </Link>
        </div>
      </div>
    </header>
  );
}
