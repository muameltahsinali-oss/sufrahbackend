"use client";

import { useCallback, useEffect, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useI18n } from "../../../lib/i18n/useI18n";
import { cn } from "../../ui/cn";
import ItemsTab from "./ItemsTab";
import ShareTab from "./ShareTab";
import LivePreviewPane from "./LivePreviewPane";

const TAB_IDS = ["content", "share"];

export default function MenuWorkspace() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { t } = useI18n();

  const rawTab = searchParams.get("tab") || "content";
  const activeTab = TAB_IDS.includes(rawTab) ? rawTab : "content";

  useEffect(() => {
    if (rawTab === "design") {
      router.replace("/dashboard/menu/appearance", { scroll: false });
      return;
    }
    if (!TAB_IDS.includes(rawTab)) {
      const next = new URLSearchParams(searchParams.toString());
      next.set("tab", "content");
      router.replace(`/dashboard/menu?${next.toString()}`, { scroll: false });
    }
  }, [rawTab, router, searchParams]);

  const setTab = useCallback(
    (tab) => {
      const next = new URLSearchParams(searchParams.toString());
      next.set("tab", tab);
      router.replace(`/dashboard/menu?${next.toString()}`, { scroll: false });
    },
    [router, searchParams],
  );

  const tabs = useMemo(
    () => [
      { id: "content", label: t("workspace.tab.content") },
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
          <p className="mt-1 text-sm text-zinc-600">{t("workspace.subtitleTwoTabs")}</p>
        </div>
      </div>

      <div
        className="flex gap-1 overflow-x-auto rounded-2xl border border-zinc-200/80 bg-zinc-50/80 p-1 shadow-sm"
        role="tablist"
        aria-label={t("workspace.title")}
      >
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            onClick={() => setTab(tab.id)}
            className={cn(
              "min-h-11 shrink-0 rounded-xl px-4 py-2 text-sm font-semibold transition-colors",
              activeTab === tab.id ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-600 hover:text-zinc-900",
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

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
          {activeTab === "content" ? <ItemsTab embedded /> : null}
          {activeTab === "share" ? <ShareTab embedded /> : null}
        </div>
        {showLivePreview ? <LivePreviewPane /> : null}
      </div>
    </div>
  );
}
