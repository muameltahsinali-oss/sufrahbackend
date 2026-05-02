"use client";

import Link from "next/link";
import DesignTab from "../../../../components/dashboard/menu-edit/DesignTab";
import { cn } from "../../../../components/ui/cn";
import { useI18n } from "../../../../lib/i18n/useI18n";

export default function MenuAppearancePage() {
  const { t } = useI18n();

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-zinc-200/90 bg-gradient-to-b from-zinc-50 to-white p-4 shadow-sm sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <h1 className="text-xl font-semibold tracking-tight text-zinc-900">{t("appearance.page.heroTitle")}</h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-zinc-600">{t("appearance.page.heroSubtitle")}</p>
          </div>
          <Link
            href="/dashboard/menu?tab=content"
            className={cn(
              "inline-flex h-10 shrink-0 items-center justify-center rounded-xl px-4 text-sm font-medium transition",
              "bg-mist text-ink hover:bg-silver/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/15",
              "w-full sm:w-auto",
            )}
          >
            {t("appearance.page.backToContent")}
          </Link>
        </div>
      </section>

      <DesignTab embedded />
    </div>
  );
}
