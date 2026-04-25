"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useDashboardUxStore } from "../../store/dashboardUxStore";
import { Button } from "../ui/Button";
import { useI18n } from "../../lib/i18n/useI18n";
import { getAuthUser } from "../../lib/authSession";

export default function OnboardingTour({ disabled = false }) {
  const router = useRouter();
  const pathname = usePathname();
  const { t } = useI18n();
  const completeTour = useDashboardUxStore((s) => s.completeTour);
  const tourCompleted = useDashboardUxStore((s) => s.tourCompleted);
  const hydrated = useDashboardUxStore((s) => s.hydrated);
  const mode = useDashboardUxStore((s) => s.mode);
  const onboardingByUser = useDashboardUxStore((s) => s.onboardingByUser);
  const [idx, setIdx] = useState(0);
  const [targetRect, setTargetRect] = useState(null);
  const userId = String(getAuthUser()?.id || "");
  const onboarding = userId ? onboardingByUser?.[userId] : null;
  const entryChosen = onboarding?.entryChosen || null;
  const onboardingDone = Boolean(onboarding?.aiCompleted || onboarding?.wizardCompleted || onboarding?.published);

  const open = hydrated && !tourCompleted && mode === "basic" && !disabled && entryChosen && !onboardingDone;
  const TOUR_STEPS = useMemo(
    () => [
      {
        text: t("ux.tour.s1"),
        selector: '[data-tour="menu-edit"]',
        route: "/dashboard",
      },
      {
        text: t("ux.tour.s2"),
        selector: '[data-tour="add-item"]',
        route: "/dashboard/menu/catalog",
      },
      {
        text: t("ux.tour.s3"),
        selector: '[data-tour="menu-publish"]',
        route: "/dashboard/menu",
      },
      {
        text: t("ux.tour.s4"),
        selector: '[data-tour="add-item"]',
        route: "/dashboard/menu/catalog",
      },
    ],
    [t],
  );
  const last = idx >= TOUR_STEPS.length - 1;
  const step = TOUR_STEPS[idx];

  useEffect(() => {
    if (!open) return;
    if (!step?.route) return;
    if (pathname === step.route) return;
    router.push(step.route);
  }, [open, step?.route, pathname, router]);

  useEffect(() => {
    if (!open || !step?.selector) return;
    let raf = 0;
    const scan = () => {
      const el = document.querySelector(step.selector);
      if (el) {
        const r = el.getBoundingClientRect();
        setTargetRect({ top: r.top, left: r.left, width: r.width, height: r.height });
      } else {
        setTargetRect(null);
      }
      raf = window.requestAnimationFrame(scan);
    };
    raf = window.requestAnimationFrame(scan);
    return () => window.cancelAnimationFrame(raf);
  }, [open, step?.selector, pathname]);

  if (!open) return null;

  return (
    <>
      <div className="pointer-events-none fixed inset-0 z-40 bg-black/30" />
      {targetRect ? (
        <>
          <div
            className="pointer-events-none fixed z-50 rounded-xl border-2 border-emerald-400 shadow-[0_0_0_9999px_rgba(0,0,0,0.35)]"
            style={{
              top: Math.max(8, targetRect.top - 6),
              left: Math.max(8, targetRect.left - 6),
              width: targetRect.width + 12,
              height: targetRect.height + 12,
            }}
          />
          <div
            className="pointer-events-none fixed z-50 animate-bounce text-2xl"
            style={{
              top: Math.max(0, targetRect.top - 36),
              left: Math.max(8, targetRect.left + Math.min(targetRect.width - 20, 16)),
            }}
            aria-hidden="true"
          >
            🖱️
          </div>
        </>
      ) : null}

      <div className="fixed inset-x-0 bottom-4 z-[60] mx-auto w-[min(760px,calc(100%-2rem))] rounded-2xl border border-zinc-200 bg-white p-4 shadow-2xl">
        <div className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
          {t("ux.tour.title")} ({idx + 1}/{TOUR_STEPS.length})
        </div>
        <div className="mt-1 text-sm text-zinc-800">{step?.text}</div>
        <div className="mt-3 flex items-center justify-between gap-2">
          <Button variant="ghost" size="sm" onClick={() => completeTour()}>
            {t("ux.tour.skip")}
          </Button>
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" disabled={idx === 0} onClick={() => setIdx((v) => Math.max(0, v - 1))}>
              {t("common.back")}
            </Button>
            <Button
              size="sm"
              onClick={() => {
                if (last) completeTour();
                else setIdx((v) => Math.min(TOUR_STEPS.length - 1, v + 1));
              }}
            >
              {last ? t("ux.tour.finish") : t("common.next")}
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
