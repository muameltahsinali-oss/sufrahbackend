"use client";

import { useEffect, useState } from "react";
import { menuApi } from "../../../features/menu/menu.api";
import { useI18n } from "../../../lib/i18n/useI18n";
import { Button } from "../../../components/ui/Button";
import { useToastStore } from "../../../components/ui/toastStore";

function formatDateTime(iso, locale) {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString(locale === "ar" ? "ar-SA" : "en-US", { dateStyle: "medium", timeStyle: "short" });
}

export default function RepTasksPage() {
  const { t, locale } = useI18n();
  const pushToast = useToastStore((s) => s.push);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [savingId, setSavingId] = useState(0);

  async function load() {
    setLoading(true);
    setError("");
    try {
      const res = await menuApi.getSalesRepTasks();
      setTasks(Array.isArray(res?.data) ? res.data : []);
    } catch (e) {
      setError(e?.message || t("rep.error.load"));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function markDone(taskId) {
    setSavingId(taskId);
    setError("");
    try {
      await menuApi.updateSalesRepTask(taskId, { status: "done" });
      pushToast({ variant: "success", message: t("rep.tasks.toast.done") });
      await load();
    } catch (e) {
      const message = e?.message || t("rep.error.load");
      setError(message);
      pushToast({ variant: "danger", message });
    } finally {
      setSavingId(0);
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold text-ink">{t("rep.tasks.title")}</h1>
        <p className="mt-1 text-sm text-graphite">{t("rep.tasks.subtitle")}</p>
      </div>
      {error ? <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">{error}</div> : null}
      {loading ? (
        <p className="text-sm text-graphite">{t("common.loading")}</p>
      ) : tasks.length === 0 ? (
        <p className="rounded-xl border border-dashed border-black/10 bg-paper px-4 py-6 text-center text-sm text-graphite">{t("rep.tasks.empty")}</p>
      ) : (
        <div className="space-y-2">
          {tasks.map((task) => (
            <div key={task.id} className="rounded-xl border border-black/10 bg-white px-4 py-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-medium text-ink">{task.title}</p>
                  <p className="text-sm text-graphite">{formatDateTime(task.due_at, locale)}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full border border-black/10 bg-mist px-2 py-1 text-xs text-ink">{task.status}</span>
                  {task.status !== "done" ? (
                    <Button type="button" size="sm" variant="secondary" loading={savingId === task.id} onClick={() => markDone(task.id)}>
                      {t("rep.tasks.markDone")}
                    </Button>
                  ) : null}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
