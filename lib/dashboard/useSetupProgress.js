"use client";

import { useMemo } from "react";
import { useDashboardUxStore } from "../../store/dashboardUxStore";
import { getAuthUser } from "../authSession";

const STEPS = ["createMenu", "addItems", "customizeDesign", "shareMenu"];

/**
 * Guided setup funnel: create menu → items → design → share.
 * Steps 1–2 derive from API/menu store; 3–4 from persisted UX flags + legacy progress.published.
 */
export function useSetupProgress({ menusCount = 0, activeMenuId = null, itemsCount = 0 } = {}) {
  const progress = useDashboardUxStore((s) => s.progress);
  const setupByUser = useDashboardUxStore((s) => s.setupByUser);

  return useMemo(() => {
    const userId = String(getAuthUser()?.id || "").trim();
    const setup = userId ? setupByUser?.[userId] : null;
    const designCustomizeDone = Boolean(setup?.designCustomizeDone);
    const shareFlowDone = Boolean(setup?.shareFlowDone);

    const stepCreateMenuDone = menusCount > 0 && Boolean(activeMenuId);
    const stepAddItemsDone = itemsCount > 0;
    const stepCustomizeDone =
      designCustomizeDone || Boolean(progress?.templateChosen);
    const stepShareDone = shareFlowDone || Boolean(progress?.published);

    const steps = [
      { id: "createMenu", key: STEPS[0], done: stepCreateMenuDone },
      { id: "addItems", key: STEPS[1], done: stepAddItemsDone },
      { id: "customizeDesign", key: STEPS[2], done: stepCustomizeDone },
      { id: "shareMenu", key: STEPS[3], done: stepShareDone },
    ];

    const doneCount = steps.filter((s) => s.done).length;
    const allComplete = doneCount === 4;
    let currentStepIndex = -1;
    if (!allComplete) {
      currentStepIndex = steps.findIndex((s) => !s.done);
      if (currentStepIndex < 0) currentStepIndex = 0;
    }

    return {
      steps,
      doneCount,
      pct: Math.round((doneCount / 4) * 100),
      allComplete,
      /** 0–3 while incomplete, null when all done */
      currentStepIndex: allComplete ? null : currentStepIndex,
      currentStepId: allComplete ? null : steps[currentStepIndex]?.id ?? null,
    };
  }, [menusCount, activeMenuId, itemsCount, progress?.templateChosen, progress?.published, setupByUser]);
}

export { STEPS };
