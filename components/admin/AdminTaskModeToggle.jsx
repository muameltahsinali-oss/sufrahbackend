"use client";

import { useAdminUxStore } from "../../store/adminUxStore";
import { useI18n } from "../../lib/i18n/useI18n";
import { cn } from "../ui/cn";

export function AdminTaskModeToggle() {
  const { t } = useI18n();
  const taskMode = useAdminUxStore((s) => s.taskMode);
  const setTaskMode = useAdminUxStore((s) => s.setTaskMode);

  return (
    <div
      className="inline-flex rounded-xl border border-black/10 bg-mist/40 p-0.5 shadow-inner"
      role="group"
      aria-label={t("admin.taskMode.groupLabel")}
    >
      <button
        type="button"
        onClick={() => setTaskMode(false)}
        aria-pressed={!taskMode}
        className={cn(
          "min-h-9 rounded-[10px] px-3 text-xs font-semibold transition-colors duration-200",
          !taskMode ? "bg-white text-ink shadow-sm" : "text-graphite hover:text-ink",
        )}
      >
        {t("admin.taskMode.normal")}
      </button>
      <button
        type="button"
        onClick={() => setTaskMode(true)}
        aria-pressed={taskMode}
        className={cn(
          "min-h-9 rounded-[10px] px-3 text-xs font-semibold transition-colors duration-200",
          taskMode ? "bg-amber-100 text-amber-950 shadow-sm ring-1 ring-amber-300/60" : "text-graphite hover:text-ink",
        )}
      >
        {t("admin.taskMode.task")}
      </button>
    </div>
  );
}
