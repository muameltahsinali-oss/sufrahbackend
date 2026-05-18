"use client";

import { useEffect } from "react";
import RouteErrorCard, { RouteErrorButton } from "../components/ui/RouteErrorCard";
import { useI18n } from "../lib/i18n/useI18n";

export default function GlobalError({ error, reset }) {
  const { t } = useI18n();

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <RouteErrorCard
      title={t("site.error.title")}
      description={t("site.error.desc")}
      primaryAction={<RouteErrorButton onClick={() => reset()}>{t("site.error.retry")}</RouteErrorButton>}
      secondaryAction={
        <RouteErrorButton href="/" variant="secondary">
          {t("site.error.home")}
        </RouteErrorButton>
      }
    />
  );
}
