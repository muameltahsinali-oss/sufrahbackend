"use client";

import dynamic from "next/dynamic";
import { Suspense } from "react";
import AppErrorBoundary from "../observability/AppErrorBoundary";
import { useI18n } from "../../lib/i18n/useI18n";

const MenuRenderer = dynamic(() => import("../menu/MenuRenderer"), {
  ssr: false,
  loading: () => <MenuSettingsPreviewFallback />,
});

function MenuSettingsPreviewFallback() {
  const { t } = useI18n();
  return <div className="p-4 text-sm text-zinc-600">{t("preview.loading")}</div>;
}

export default function MenuSettingsPreview({ data, previewTemplate, previewSettings }) {
  const { t } = useI18n();

  if (!data) return null;

  return (
    <Suspense fallback={<MenuSettingsPreviewFallback />}>
      <AppErrorBoundary
        fallback={
          <div className="p-4 text-sm text-amber-800">{t("settings.preview.error")}</div>
        }
      >
        <MenuRenderer
          data={data}
          previewTemplate={previewTemplate}
          previewSettings={previewSettings}
          draftSettingsOnly
          hideChrome
          previewMode
        />
      </AppErrorBoundary>
    </Suspense>
  );
}
