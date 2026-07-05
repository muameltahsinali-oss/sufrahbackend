"use client";

import { useCallback, useEffect, useMemo } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useI18n } from "../../../lib/i18n/useI18n";
import { cn } from "../../ui/cn";
import ItemsTab from "./ItemsTab";
import ShareTab from "./ShareTab";
import LivePreviewPane from "./LivePreviewPane";
import PricesTab from "./PricesTab";

const TAB_IDS = ["content", "prices", "share"];

export default function MenuWorkspace() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { t } = useI18n();

  const pathname = usePathname();
  const resellerMatch = pathname?.match(/^\/reseller\/menus\/(\d+)/);
  const basePath = pathname?.startsWith("/tenant-dashboard")
    ? "/tenant-dashboard"
    : resellerMatch
      ? resellerMatch[0]
      : "/dashboard";
  const workspacePath = resellerMatch ? `${basePath}/workspace` : `${basePath}/menu`;

  const rawTab = searchParams.get("tab") || "content";
  const activeTab = TAB_IDS.includes(rawTab) ? rawTab : "content";

  useEffect(() => {
    if (rawTab === "design") {
      const isTenant = basePath.startsWith("/tenant-dashboard");
      router.replace(
        isTenant
          ? `${basePath}/menu/settings`
          : resellerMatch
            ? `${basePath}/appearance`
            : `${basePath}/menu/appearance`,
        { scroll: false },
      );
      return;
    }
    if (!TAB_IDS.includes(rawTab)) {
      const next = new URLSearchParams(searchParams.toString());
      next.set("tab", "content");
      router.replace(`${workspacePath}?${next.toString()}`, { scroll: false });
    }
  }, [rawTab, router, searchParams, basePath, workspacePath, resellerMatch]);

  const setTab = useCallback(
    (tab) => {
      const next = new URLSearchParams(searchParams.toString());
      next.set("tab", tab);
      router.replace(`${workspacePath}?${next.toString()}`, { scroll: false });
    },
    [router, searchParams, workspacePath],
  );

  const tabs = useMemo(
    () => [
      { id: "content", label: t("workspace.tab.content") },
      { id: "prices", label: t("dash.sidebar.items.prices") || "الأسعار" },
      { id: "share", label: t("workspace.tab.share") },
    ],
    [t],
  );

  const showLivePreview = activeTab === "share";

  return (
    <div className={cn("space-y-4", showLivePreview ? "pb-20 lg:pb-6" : "pb-6")}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h1 className="truncate text-xl font-semibold tracking-tight text-zinc-900">{t("workspace.title")}</h1>
        </div>
      </div>

      {!resellerMatch ? (
        <div className="flex gap-1 overflow-x-auto border-b border-zinc-200/70 pb-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              aria-controls={`menu-workspace-panel-${tab.id}`}
              onClick={() => setTab(tab.id)}
              className={cn(
                "shrink-0 rounded-xl px-3 py-2 text-sm font-medium transition",
                activeTab === tab.id ? "bg-zinc-100 text-zinc-900" : "text-zinc-600 hover:bg-zinc-50",
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      ) : null}

      <div
        className={cn(
          showLivePreview && "lg:grid lg:grid-cols-[minmax(0,1fr)_min(340px,34vw)] lg:items-start lg:gap-6",
        )}
      >
        <div
          className="min-w-0 transition-opacity duration-200"
          role="tabpanel"
          id={`menu-workspace-panel-${activeTab}`}
        >
          <div className={activeTab === "content" ? "block" : "hidden"}>
            <ItemsTab embedded />
          </div>
          {activeTab === "prices" ? <PricesTab embedded /> : null}
          {activeTab === "share" ? <ShareTab embedded /> : null}
        </div>
        {showLivePreview ? <LivePreviewPane /> : null}
      </div>
    </div>
  );
}
