"use client";

import Link from "next/link";
import { useI18n } from "../../lib/i18n/useI18n";

export default function PublicMenuNotFound() {
  const { t } = useI18n();

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-xl border border-zinc-200 bg-white p-6 text-start dark:border-white/10 dark:bg-zinc-950">
        <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{t("public.notFound.title")}</div>
        <div className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{t("public.notFound.desc")}</div>
        <div className="mt-4">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center justify-center rounded-xl bg-zinc-900 px-4 text-sm font-semibold text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-100"
          >
            {t("public.notFound.home")}
          </Link>
        </div>
      </div>
    </div>
  );
}
