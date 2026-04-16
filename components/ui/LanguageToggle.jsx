"use client";

import { cn } from "./cn";
import { useI18n } from "../../lib/i18n/useI18n";

export function LanguageToggle({ className }) {
  const { locale, setLocale, t } = useI18n();

  return (
    <div
      className={cn("inline-flex items-center rounded-xl border border-zinc-200 bg-zinc-100/80 p-0.5 dark:border-white/10 dark:bg-white/5", className)}
      role="group"
      aria-label={t("lang.toggle")}
    >
      <button
        type="button"
        onClick={() => setLocale("en")}
        className={cn(
          "min-h-10 min-w-[4.5rem] rounded-lg px-3 py-2 text-xs font-semibold transition sm:text-sm",
          locale === "en"
            ? "bg-white text-zinc-900 shadow-sm dark:bg-zinc-900 dark:text-zinc-100"
            : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100",
        )}
        aria-pressed={locale === "en"}
      >
        {t("lang.en")}
      </button>
      <button
        type="button"
        onClick={() => setLocale("ar")}
        className={cn(
          "min-h-10 min-w-[4.5rem] rounded-lg px-3 py-2 text-xs font-semibold transition sm:text-sm",
          locale === "ar"
            ? "bg-white text-zinc-900 shadow-sm dark:bg-zinc-900 dark:text-zinc-100"
            : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100",
        )}
        aria-pressed={locale === "ar"}
      >
        {t("lang.ar")}
      </button>
    </div>
  );
}
