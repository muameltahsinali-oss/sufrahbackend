"use client";

import Link from "next/link";
import { useI18n } from "../../lib/i18n/useI18n";

/**
 * Localized error / not-found state for public mall routes.
 * @param {{ variant?: "notFound" | "loadError" | "categoryLoadError", message?: string }} props
 */
export default function MallPublicErrorState({ variant = "notFound", message }) {
  const { t, dir } = useI18n();
  const isNotFound = variant === "notFound";

  const title = isNotFound
    ? t("mall.public.mallNotFound")
    : variant === "categoryLoadError"
      ? t("mall.public.categoryLoadError")
      : t("mall.public.loadError");

  const description = isNotFound
    ? t("mall.public.mallNotFoundDesc")
    : message?.trim()
      ? t("mall.public.loadErrorDesc", { message: message.trim() })
      : t("mall.public.loadErrorGeneric");

  return (
    <div
      className="flex min-h-screen flex-col items-center justify-center bg-gray-50 p-6 text-center font-sans"
      dir={dir}
    >
      <div className="w-full max-w-md rounded-2xl border border-black/8 bg-white p-8 shadow-sm">
        <div className="mb-4 text-4xl">{isNotFound ? "🏪" : "⚠️"}</div>
        <h1 className="mb-2 text-xl font-bold text-ink">{title}</h1>
        <p className="mb-6 text-sm text-graphite">{description}</p>
        <Link
          href="/"
          className="inline-block rounded-xl bg-brand px-6 py-2.5 text-sm font-semibold text-white transition-all hover:bg-brand/90"
        >
          {t("mall.public.backHome")}
        </Link>
      </div>
    </div>
  );
}
