"use client";

import { useLayoutEffect } from "react";
import { useRouter } from "next/navigation";
import { useI18n } from "../../../../lib/i18n/useI18n";
import { Skeleton } from "../../../../components/ui/Skeleton";

export default function CatalogRedirectPage() {
  const router = useRouter();
  const { t } = useI18n();

  useLayoutEffect(() => {
    router.replace("/dashboard/menu?tab=content");
  }, [router]);

  return (
    <div className="space-y-3 py-8">
      <Skeleton className="h-8 w-48" />
      <p className="text-sm text-zinc-600">{t("common.loading")}</p>
    </div>
  );
}
