"use client";

import TemplateRatingCard from "./TemplateRatingCard";
import { useI18n } from "../../lib/i18n/useI18n";

export default function RatingsPage({ runtime }) {
  const { t, dir } = useI18n();

  return (
    <div className="min-h-screen bg-[#F9FAFB] pb-32 font-sans mall-pb-nav" dir={dir}>
      <header className="sticky top-0 z-40 flex items-center justify-center border-b border-slate-100 bg-white px-4 py-4">
        <h1 className="text-base font-extrabold text-slate-900">{t("mall.nav.ratings")}</h1>
      </header>

      <div className="mx-auto max-w-md px-5 py-6">
        <TemplateRatingCard menuId={runtime.menu?.id} variant="mall-browse" />
      </div>
    </div>
  );
}
