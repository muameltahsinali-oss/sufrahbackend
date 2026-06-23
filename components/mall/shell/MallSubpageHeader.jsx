"use client";

import { ArrowRight } from "lucide-react";
import { useI18n } from "../../../lib/i18n/useI18n";

export default function MallSubpageHeader({ title, onBack, rightAction, centerTitle = true }) {
  const { t } = useI18n();

  return (
    <header className="sticky top-0 z-40 flex shrink-0 items-center justify-between border-b border-slate-100 bg-white/95 px-4 py-3 backdrop-blur-md">
      <button
        type="button"
        onClick={onBack}
        className="-ms-2 rounded-full p-2 text-slate-800 transition hover:bg-slate-50"
        aria-label={t("mall.menu.back")}
      >
        <ArrowRight className="h-5 w-5" />
      </button>
      <h1
        className={`text-base font-extrabold text-slate-900 ${centerTitle ? "flex-1 text-center" : ""}`}
      >
        {title}
      </h1>
      {rightAction || <span className="w-9" aria-hidden />}
    </header>
  );
}
