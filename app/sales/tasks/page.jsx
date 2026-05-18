"use client";

import { useEffect, useState } from "react";
import { salesApi } from "../../../features/sales/sales.api";
import { useI18n } from "../../../lib/i18n/useI18n";
import { Button } from "../../../components/ui/Button";
import { FloatingInput } from "../../../components/ui/FloatingInput";
import { useToastStore } from "../../../components/ui/toastStore";

export default function SalesTasksPage() {
  const { t } = useI18n();
  const pushToast = useToastStore((s) => s.push);
  const [tasks, setTasks] = useState([]);
  const [reps, setReps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [draft, setDraft] = useState({ title: "", assigned_rep_id: "", due_at: "" });

  async function load() {
    setLoading(true);
    setError("");
    try {
      const [taskRes, repRes] = await Promise.all([salesApi.listTasks(), salesApi.listReps()]);
      setTasks(Array.isArray(taskRes?.data) ? taskRes.data : []);
      setReps(Array.isArray(repRes?.data) ? repRes.data : []);
    } catch (e) {
      setError(e?.message || t("sales.error.load"));
      setTasks([]);
      setReps([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function createTask(e) {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setError("");
    try {
      await salesApi.createTask({
        title: draft.title.trim(),
        assigned_rep_id: Number(draft.assigned_rep_id),
        due_at: draft.due_at || null,
      });
      setDraft({ title: "", assigned_rep_id: "", due_at: "" });
      await load();
    } catch (e) {
      setError(e?.message || t("sales.error.save"));
    } finally {
      setSaving(false);
    }
  }

  async function markDone(taskId) {
    setError("");
    try {
      await salesApi.updateTask(taskId, { status: "done" });
      pushToast({ variant: "success", message: t("sales.tasks.toast.done") });
      await load();
    } catch (e) {
      const message = e?.message || t("sales.error.save");
      setError(message);
      pushToast({ variant: "danger", message });
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold text-ink">{t("sales.tasks.title")}</h1>
        <p className="mt-1 text-sm text-graphite">{t("sales.tasks.subtitle")}</p>
      </div>

      <form onSubmit={createTask} className="grid gap-3 rounded-xl border border-black/10 bg-paper p-3 md:grid-cols-3">
        <FloatingInput id="task-title" label={t("sales.tasks.field.title")} value={draft.title} onChange={(e) => setDraft((v) => ({ ...v, title: e.target.value }))} />
        <select value={draft.assigned_rep_id} onChange={(e) => setDraft((v) => ({ ...v, assigned_rep_id: e.target.value }))} className="h-11 rounded-xl border border-black/10 bg-white px-3 text-sm text-ink">
          <option value="">{t("sales.tasks.pickRep")}</option>
          {reps.map((rep) => (
            <option key={rep.id} value={String(rep.id)}>
              {rep.name}
            </option>
          ))}
        </select>
        <FloatingInput id="task-due" type="datetime-local" label={t("sales.tasks.field.due")} value={draft.due_at} onChange={(e) => setDraft((v) => ({ ...v, due_at: e.target.value }))} />
        <div className="md:col-span-3">
          <Button type="submit" loading={saving} disabled={!draft.title.trim() || !draft.assigned_rep_id}>
            {t("sales.tasks.add")}
          </Button>
        </div>
      </form>

      {error ? <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">{error}</div> : null}
      {loading ? (
        <p className="text-sm text-graphite">{t("common.loading")}</p>
      ) : (
        <div className="space-y-2">
          {tasks.map((task) => (
            <div key={task.id} className="rounded-xl border border-black/10 bg-white px-4 py-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-medium text-ink">{task.title}</p>
                  <p className="text-sm text-graphite">{task?.assigned_rep?.name || "—"}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full border border-black/10 bg-mist px-2 py-1 text-xs text-ink">{task.status}</span>
                  {task.status !== "done" ? (
                    <Button type="button" size="sm" variant="secondary" onClick={() => markDone(task.id)}>
                      {t("sales.tasks.markDone")}
                    </Button>
                  ) : null}
                </div>
              </div>
            </div>
          ))}
          {!tasks.length ? <p className="text-sm text-graphite">{t("sales.tasks.empty")}</p> : null}
        </div>
      )}
    </div>
  );
}
