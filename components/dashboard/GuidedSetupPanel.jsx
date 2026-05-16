"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { Button } from "../ui/Button";
import { cn } from "../ui/cn";
import { useI18n } from "../../lib/i18n/useI18n";
import { useSetupProgress } from "../../lib/dashboard/useSetupProgress";
import MenuPhotoAiLauncher from "./MenuPhotoAiLauncher";

export default function GuidedSetupPanel({
  menusCount,
  activeMenuId,
  itemsCount,
  className,
}) {
  const { t } = useI18n();
  const router = useRouter();
  const { steps, pct, allComplete, currentStepId } = useSetupProgress({
    menusCount,
    activeMenuId,
    itemsCount,
  });

  const { title, desc, cta, href } = useMemo(() => {
    switch (currentStepId) {
      case "createMenu":
        return {
          title: t("setup.case.noMenu.title"),
          desc: t("setup.case.noMenu.desc"),
          cta: t("setup.cta.createMenu"),
          href: "/dashboard/create",
        };
      case "addItems":
        return {
          title: t("setup.case.noItems.title"),
          desc: t("setup.case.noItems.desc"),
          cta: t("setup.cta.addItem"),
          href: "/dashboard/menu?tab=content",
        };
      case "customizeDesign":
        return {
          title: t("setup.case.design.title"),
          desc: t("setup.case.design.desc"),
          cta: t("setup.cta.customize"),
          href: "/dashboard/menu/appearance",
        };
      case "shareMenu":
        return {
          title: t("setup.case.share.title"),
          desc: t("setup.case.share.desc"),
          cta: t("setup.cta.share"),
          href: "/dashboard/menu?tab=share",
        };
      default:
        return { title: "", desc: "", cta: "", href: "/dashboard" };
    }
  }, [currentStepId, t]);

  if (allComplete) return null;

  return (
    <div
      className={cn(
        "overflow-hidden rounded-2xl border border-zinc-200/90 bg-gradient-to-b from-zinc-50 to-white shadow-sm",
        className,
      )}
    >
      <div className="h-1.5 w-full bg-zinc-100">
        <div
          className="h-full bg-zinc-900 transition-all duration-500 ease-out"
          style={{ width: `${pct}%` }}
        />
      </div>
      <div className="p-4 sm:p-6">
        <h2 className="text-lg font-semibold tracking-tight text-zinc-900">{t("setup.guide.title")}</h2>
        <p className="mt-1 text-sm text-zinc-600">{t("setup.guide.subtitle")}</p>

        <ol className="mt-5 flex flex-wrap gap-2 sm:gap-3" aria-label={t("setup.progress.title")}>
          {steps.map((step, idx) => (
            <li
              key={step.id}
              className={cn(
                "flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors sm:text-sm",
                step.done
                  ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                  : "border-zinc-200 bg-white text-zinc-600",
              )}
            >
              <span
                className={cn(
                  "flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold",
                  step.done ? "bg-emerald-600 text-white" : "bg-zinc-200 text-zinc-700",
                )}
                aria-hidden
              >
                {step.done ? "✓" : idx + 1}
              </span>
              <span className="whitespace-nowrap">{t(`setup.progress.${step.id}`)}</span>
            </li>
          ))}
        </ol>

        <div className="mt-6 rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm sm:p-5">
          <h3 className="text-base font-semibold text-zinc-900">{title}</h3>
          <p className="mt-1 text-sm text-zinc-600">{desc}</p>
          <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
            <Button type="button" className="min-h-11 w-full sm:w-auto" onClick={() => router.push(href)}>
              {cta}
            </Button>
            {currentStepId === "createMenu" ? (
              <MenuPhotoAiLauncher className="w-full sm:w-auto" />
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
