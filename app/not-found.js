"use client";

import RouteErrorCard, { RouteErrorButton } from "../components/ui/RouteErrorCard";
import { useI18n } from "../lib/i18n/useI18n";

export default function NotFound() {
  const { t } = useI18n();

  return (
    <RouteErrorCard
      title={t("site.notFound.title")}
      description={t("site.notFound.desc")}
      primaryAction={
        <RouteErrorButton href="/">{t("site.notFound.home")}</RouteErrorButton>
      }
    />
  );
}
