"use client";

import { useEffect, useId, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import { useMenuStore } from "../../../../store/menuStore";
import { useMenuContext } from "../../../../store/menuContext";
import { Button } from "../../../../components/ui/Button";
import { Card, CardContent, CardHeader } from "../../../../components/ui/Card";
import { FloatingInput } from "../../../../components/ui/FloatingInput";
import { Modal } from "../../../../components/ui/Modal";
import { Skeleton } from "../../../../components/ui/Skeleton";
import { useToastStore } from "../../../../components/ui/toastStore";
import { useI18n } from "../../../../lib/i18n/useI18n";

export default function CategoriesPage() {
  const router = useRouter();
  const { t } = useI18n();
  const pushToast = useToastStore((s) => s.push);
  const hydrated = useMenuContext((s) => s.hydrated);
  const activeMenu = useMenuContext((s) => s.activeMenu);
  const hydrate = useMenuContext((s) => s.hydrate);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    if (hydrated && !activeMenu) router.replace("/dashboard");
  }, [hydrated, activeMenu, router]);

  const formId = useId();
  const ensureLoaded = useMenuStore((s) => s.ensureLoaded);
  const categories = useMenuStore((s) => s.categories);
  const loading = useMenuStore((s) => s.loading);
  const error = useMenuStore((s) => s.error);
  const addCategoryToStore = useMenuStore((s) => s.addCategory);
  const editCategoryInStore = useMenuStore((s) => s.editCategory);
  const deleteCategoryFromStore = useMenuStore((s) => s.deleteCategory);

  const [editingId, setEditingId] = useState(null);
  const [editingName, setEditingName] = useState("");
  const [addOpen, setAddOpen] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [newName, setNewName] = useState("");

  useEffect(() => {
    ensureLoaded();
  }, [ensureLoaded]);

  const editingCategory = useMemo(() => {
    if (!editingId) return null;
    return categories.find((c) => c.id === editingId) ?? null;
  }, [categories, editingId]);

  function startEdit(category) {
    setEditingId(category.id);
    setEditingName(category.name);
  }

  function cancelEdit() {
    setEditingId(null);
    setEditingName("");
  }

  async function saveEdit() {
    const trimmed = editingName.trim();
    if (!editingId) return;
    if (!trimmed) return;

    await editCategoryInStore(editingId, trimmed);
    pushToast({ title: t("dash.home.saved"), message: t("cat.toast.saved"), variant: "success" });
    cancelEdit();
  }

  async function addCategory(e) {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;

    await addCategoryToStore(trimmed);
    pushToast({ title: t("dash.home.saved"), message: t("cat.toast.added"), variant: "success" });
    setNewName("");
    setAddOpen(false);
  }

  function askDelete(category) {
    setPendingDelete(category);
    setConfirmDeleteOpen(true);
  }

  async function deleteCategory() {
    if (!pendingDelete?.id) return;
    await deleteCategoryFromStore(pendingDelete.id);
    pushToast({ title: t("dash.home.deleted"), message: pendingDelete.name, variant: "success" });
    if (editingId === pendingDelete.id) cancelEdit();
    setConfirmDeleteOpen(false);
    setPendingDelete(null);
  }

  const disableSave = !editingName.trim() || !editingCategory;

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
      </div>
      {hydrated && !activeMenu ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-200">
          {t("cat.selectMenu")}
        </div>
      ) : null}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="truncate text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">{t("cat.title")}</h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{t("cat.subtitle")}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={() => setAddOpen(true)} disabled={loading || (hydrated && !activeMenu)}>
            {t("cat.add")}
          </Button>
        </div>
      </div>

      {error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300">
          {error}
        </div>
      ) : null}

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-3">
            <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              {t("cat.all")}{" "}
              <span className="ml-2 rounded-full border border-zinc-200/70 bg-white px-2 py-0.5 text-xs font-semibold text-zinc-700 dark:border-white/10 dark:bg-zinc-950 dark:text-zinc-200">
                {categories.length}
              </span>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <Skeleton className="h-24" />
              <Skeleton className="h-24" />
              <Skeleton className="h-24" />
            </div>
          ) : categories.length === 0 ? (
            <div className="rounded-2xl border border-zinc-200/70 bg-white p-5 text-sm text-zinc-600 dark:border-white/10 dark:bg-zinc-950 dark:text-zinc-400">
              {t("cat.empty")}
              <div className="mt-4">
                <Button variant="secondary" onClick={() => setAddOpen(true)} disabled={hydrated && !activeMenu}>
                  {t("cat.add")}
                </Button>
              </div>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {categories.map((c) => {
                const isEditing = editingId === c.id;
                return (
                  <div
                    key={c.id}
                    className="group rounded-2xl border border-zinc-200/70 bg-white p-4 shadow-soft transition hover:-translate-y-0.5 hover:shadow-card dark:border-white/10 dark:bg-zinc-950"
                  >
                    {!isEditing ? (
                      <>
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">{c.name}</div>
                            <div className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                              {t("cat.id")} {c.id}
                            </div>
                          </div>
                          <div className="flex gap-1 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100">
                            <Button variant="ghost" size="sm" type="button" onClick={() => startEdit(c)}>
                              {t("common.edit")}
                            </Button>
                            <Button variant="danger" size="sm" type="button" onClick={() => askDelete(c)}>
                              {t("common.delete")}
                            </Button>
                          </div>
                        </div>
                      </>
                    ) : (
                      <div className="space-y-3">
                        <FloatingInput
                          id={`${formId}-edit-${c.id}`}
                          label={t("cat.name")}
                          value={editingName}
                          onChange={(e) => setEditingName(e.target.value)}
                        />
                        <div className="flex flex-wrap gap-2">
                          <Button type="button" loading={loading} onClick={saveEdit} disabled={disableSave}>
                            {t("common.save")}
                          </Button>
                          <Button type="button" variant="ghost" onClick={cancelEdit}>
                            {t("common.cancel")}
                          </Button>
                          <Button type="button" variant="danger" onClick={() => askDelete(c)}>
                            {t("common.delete")}
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <Modal
        title={t("cat.addModalTitle")}
        description={t("cat.addModalDesc")}
        open={addOpen}
        onClose={() => setAddOpen(false)}
      >
        <form onSubmit={addCategory} className="space-y-3">
          <FloatingInput
            id={`${formId}-new`}
            label={t("cat.name")}
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder=" "
            autoComplete="off"
          />
          <div className="flex flex-wrap gap-2 pt-2">
            <Button type="submit" loading={loading} disabled={!newName.trim() || loading}>
              {t("common.add")}
            </Button>
            <Button type="button" variant="ghost" onClick={() => setAddOpen(false)} disabled={loading}>
              {t("common.cancel")}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        title={t("cat.deleteTitle")}
        description={t("cat.deleteDesc")}
        open={confirmDeleteOpen}
        onClose={() => setConfirmDeleteOpen(false)}
      >
        <div className="space-y-4">
          <div className="rounded-2xl border border-zinc-200/70 bg-white px-4 py-3 text-sm text-zinc-700 dark:border-white/10 dark:bg-zinc-950 dark:text-zinc-200">
            {t("cat.deleting")} <span className="font-semibold">{pendingDelete?.name || t("cat.title")}</span>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="danger" type="button" onClick={deleteCategory} disabled={!pendingDelete?.id || loading}>
              {t("common.delete")}
            </Button>
            <Button variant="ghost" type="button" onClick={() => setConfirmDeleteOpen(false)} disabled={loading}>
              {t("common.cancel")}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

