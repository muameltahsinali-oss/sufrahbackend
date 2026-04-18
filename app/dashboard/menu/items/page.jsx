"use client";

import { useCallback, useEffect, useId, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import { useMenuStore } from "../../../../store/menuStore";
import { useMenuContext } from "../../../../store/menuContext";
import { Button } from "../../../../components/ui/Button";
import { Card, CardContent, CardHeader } from "../../../../components/ui/Card";
import { FloatingInput } from "../../../../components/ui/FloatingInput";
import { Modal } from "../../../../components/ui/Modal";
import { Skeleton } from "../../../../components/ui/Skeleton";
import { cn } from "../../../../components/ui/cn";
import { useToastStore } from "../../../../components/ui/toastStore";
import { menuApi } from "../../../../features/menu/menu.api";
import { useUserPlanStore } from "../../../../store/userPlanStore";
import { canAddItem, effectivePlan, PLAN_LIMITS } from "../../../../lib/permissions";
import UpgradeModal from "../../../../components/saas/UpgradeModal";
import { normalizeMenuSettings } from "../../../../lib/menuSettings";
import { formatMenuCurrency } from "../../../../lib/currencyFormat";
import { useI18n } from "../../../../lib/i18n/useI18n";
import { useDashboardUxStore } from "../../../../store/dashboardUxStore";
import ContextTip from "../../../../components/dashboard/ContextTip";

function Toggle({ checked, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative inline-flex h-6 w-11 items-center rounded-full border transition-colors",
        checked
          ? "border-zinc-900 bg-zinc-900 dark:border-white dark:bg-white"
          : "border-zinc-200 bg-zinc-100 dark:border-white/10 dark:bg-white/10",
      )}
    >
      <span
        className={cn(
          "inline-block h-5 w-5 transform rounded-full shadow-sm transition-transform",
          checked ? "translate-x-5 bg-white dark:bg-zinc-950" : "translate-x-0.5 bg-white dark:bg-zinc-950",
        )}
      />
    </button>
  );
}

function normalizePriceInput(value) {
  const cleaned = value.replace(/[^\d.]/g, "");
  const parts = cleaned.split(".");
  if (parts.length <= 1) return cleaned;
  return `${parts[0]}.${parts.slice(1).join("")}`;
}

async function uploadItemImage({ menuId, file }) {
  const form = new FormData();
  form.set("kind", "item");
  form.set("file", file);
  const json = await menuApi.uploadMenuAsset(menuId, form);
  return json?.data?.url || "";
}

function SelectField({ label, value, onChange, disabled, children }) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={onChange}
        disabled={disabled}
        className={cn(
          "h-12 w-full appearance-none rounded-xl border border-zinc-200 bg-white px-3 pt-4 text-sm text-zinc-900 shadow-sm outline-none transition",
          "focus:border-zinc-300 focus:ring-2 focus:ring-zinc-900/10 disabled:opacity-60",
          "dark:border-white/10 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:ring-white/10",
        )}
      >
        {children}
      </select>
      <label className="pointer-events-none absolute left-3 top-2 text-xs font-semibold text-zinc-500 dark:text-zinc-400">
        {label}
      </label>
      <svg
        viewBox="0 0 24 24"
        className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500 dark:text-zinc-400"
        fill="none"
        aria-hidden="true"
      >
        <path d="M7 10l5 5 5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    </div>
  );
}

export default function ItemsPage() {
  const router = useRouter();
  const { t, locale } = useI18n();
  const pushToast = useToastStore((s) => s.push);
  const hydrated = useMenuContext((s) => s.hydrated);
  const activeMenu = useMenuContext((s) => s.activeMenu);
  const hydrate = useMenuContext((s) => s.hydrate);

  const currency = useMemo(
    () =>
      normalizeMenuSettings(
        activeMenu?.settings && typeof activeMenu.settings === "object" ? activeMenu.settings : {},
      ).currency,
    [activeMenu?.settings],
  );

  const formatPrice = useCallback(
    (value) => formatMenuCurrency(value, currency, locale === "ar" ? "ar" : "en"),
    [currency, locale],
  );

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    if (hydrated && !activeMenu) router.replace("/dashboard");
  }, [hydrated, activeMenu, router]);

  const formId = useId();

  const ensureLoaded = useMenuStore((s) => s.ensureLoaded);
  const fetchMenu = useMenuStore((s) => s.fetchMenu);
  const categories = useMenuStore((s) => s.categories);
  const items = useMenuStore((s) => s.items);
  const loading = useMenuStore((s) => s.loading);
  const error = useMenuStore((s) => s.error);
  const addItemToStore = useMenuStore((s) => s.addItem);
  const editItemInStore = useMenuStore((s) => s.editItem);
  const deleteItemFromStore = useMenuStore((s) => s.deleteItem);
  const toggleItemAvailability = useMenuStore((s) => s.toggleItemAvailability);

  const planUser = useUserPlanStore((s) => s.user);
  const hydratePlan = useUserPlanStore((s) => s.hydrate);
  const uxMode = useDashboardUxStore((s) => s.mode);
  const markProgress = useDashboardUxStore((s) => s.markProgress);

  const [modalOpen, setModalOpen] = useState(false);
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState(null);

  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [available, setAvailable] = useState(true);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [submittingItem, setSubmittingItem] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [importingCsv, setImportingCsv] = useState(false);
  const [csvFile, setCsvFile] = useState(null);

  useEffect(() => {
    ensureLoaded();
  }, [ensureLoaded]);

  useEffect(() => {
    hydratePlan();
  }, [hydratePlan]);

  const categoryById = useMemo(() => {
    const map = new Map();
    for (const c of categories) map.set(c.id, c);
    return map;
  }, [categories]);

  const editingItem = useMemo(() => {
    if (!editingId) return null;
    return items.find((i) => i.id === editingId) ?? null;
  }, [items, editingId]);

  function resetForm(next = {}) {
    setName(next.name ?? "");
    setPrice(next.price ?? "");
    setCategoryId(next.categoryId ?? (categories[0]?.id ?? ""));
    setImageUrl(next.imageUrl ?? "");
    setAvailable(next.available ?? true);
  }

  function openAdd() {
    const gate = canAddItem(planUser, items.length);
    if (!gate.allowed) {
      setUpgradeOpen(true);
      return;
    }
    setEditingId(null);
    resetForm({ name: "", price: "", imageUrl: "", available: true });
    setModalOpen(true);
  }

  function openEdit(item) {
    setEditingId(item.id);
    resetForm({
      name: item.name,
      price: String(item.price),
      categoryId: item.categoryId,
      imageUrl: item.imageUrl ?? "",
      available: item.available,
    });
    setModalOpen(true);
  }

  function closeModal() {
    setModalOpen(false);
    setEditingId(null);
  }

  async function onPickImageFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      if (!activeMenu?.id) throw new Error(t("items.err.selectMenu"));
      setUploadingImage(true);
      const url = await uploadItemImage({ menuId: String(activeMenu.id), file });
      setImageUrl(url);
      pushToast({ title: t("items.toast.uploaded"), message: t("items.toast.imageUpdated"), variant: "success" });
    } catch (err) {
      pushToast({ title: t("items.toast.uploadFail"), message: err?.message || t("dash.home.tryAgain"), variant: "danger" });
    } finally {
      setUploadingImage(false);
      e.target.value = "";
    }
  }

  async function submitItem(e) {
    e.preventDefault();
    const trimmedName = name.trim();
    const numericPrice = Number(price);
    if (!trimmedName) return;
    if (!Number.isFinite(numericPrice) || numericPrice < 0) return;
    if (!categoryId) return;

    setSubmittingItem(true);
    try {
      if (editingId) {
        await editItemInStore(editingId, {
          name: trimmedName,
          price: numericPrice,
          categoryId,
          imageUrl: imageUrl.trim(),
          available,
        });
        pushToast({ title: t("items.toast.saved"), message: t("items.toast.updated"), variant: "success" });
      } else {
        const gate = canAddItem(planUser, items.length);
        if (!gate.allowed) {
          setUpgradeOpen(true);
          return;
        }
        await addItemToStore({
          name: trimmedName,
          price: numericPrice,
          categoryId,
          imageUrl: imageUrl.trim(),
          available,
        });
        markProgress("firstItemAdded");
        pushToast({ title: t("dash.home.saved"), message: t("items.toast.added"), variant: "success" });
      }

      closeModal();
    } finally {
      setSubmittingItem(false);
    }
  }

  function askDelete(item) {
    setPendingDelete(item);
    setConfirmDeleteOpen(true);
  }

  async function deleteItem() {
    if (!pendingDelete?.id) return;
    await deleteItemFromStore(pendingDelete.id);
    pushToast({ title: t("dash.home.deleted"), message: pendingDelete.name, variant: "success" });
    if (editingId === pendingDelete.id) closeModal();
    setConfirmDeleteOpen(false);
    setPendingDelete(null);
  }

  function toggleAvailability(item) {
    toggleItemAvailability(item.id);
    pushToast({
      title: item.available ? t("items.toast.unavailable") : t("items.toast.available"),
      message: item.name,
      variant: "default",
      timeoutMs: 1400,
    });
  }

  async function importCsv() {
    if (!csvFile) return;
    if (!activeMenu?.id) return;
    try {
      setImportingCsv(true);
      const form = new FormData();
      form.set("file", csvFile);
      const json = await menuApi.importItemsCsv(String(activeMenu.id), form);
      await fetchMenu();
      const data = json?.data || {};
      pushToast({
        title: t("items.import.successTitle"),
        message: t("items.import.successMsg", {
          categories: data.created_categories ?? 0,
          items: data.created_items ?? 0,
        }),
        variant: "success",
      });
      setImportOpen(false);
      setCsvFile(null);
    } catch (err) {
      pushToast({
        title: t("items.import.failTitle"),
        message: err?.message || t("dash.home.tryAgain"),
        variant: "danger",
      });
    } finally {
      setImportingCsv(false);
    }
  }

  function downloadCsvTemplate() {
    const content = [
      "category,name,price,image,available",
      "Burgers,Classic Burger,8.5,,true",
      "Burgers,Cheese Burger,9.0,https://example.com/cheese-burger.jpg,1",
      "Drinks,Cola,1.5,,yes",
    ].join("\n");

    const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.setAttribute("download", "sufrah-import-template.csv");
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  const canSubmit =
    Boolean(name.trim()) &&
    Boolean(categoryId) &&
    categories.length > 0 &&
    Number.isFinite(Number(price)) &&
    Number(price) >= 0;

  const maxItems = PLAN_LIMITS[effectivePlan(planUser)].maxItems;

  const grouped = useMemo(() => {
    const groups = new Map();
    for (const c of categories) groups.set(c.id, []);
    const uncategorized = [];
    for (const it of items) {
      if (it.categoryId && groups.has(it.categoryId)) groups.get(it.categoryId).push(it);
      else uncategorized.push(it);
    }
    return { groups, uncategorized };
  }, [categories, items]);

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
      </div>
      {hydrated && !activeMenu ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-200">
          {t("items.selectMenu")}
        </div>
      ) : null}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="truncate text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">{t("items.title")}</h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            {t("items.subtitle")}{" "}
            <span className="text-zinc-500 dark:text-zinc-500">
              {t("items.planLine", { current: items.length, max: maxItems.toLocaleString() })}
            </span>
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            type="button"
            variant="secondary"
            onClick={() => setImportOpen(true)}
            disabled={loading || (hydrated && !activeMenu)}
          >
            {t("items.import.cta")}
          </Button>
          <Button type="button" onClick={openAdd} disabled={loading || (hydrated && !activeMenu) || categories.length === 0} data-tour="add-item">
            {t("items.addBtn")}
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
              {t("items.allItems")}{" "}
              <span className="ml-2 rounded-full border border-zinc-200/70 bg-white px-2 py-0.5 text-xs font-semibold text-zinc-700 dark:border-white/10 dark:bg-zinc-950 dark:text-zinc-200">
                {items.length}
              </span>
            </div>
            {categories.length === 0 ? (
              <Button variant="secondary" onClick={() => router.push("/dashboard/menu/categories")}>
                {t("items.createCatsFirst")}
              </Button>
            ) : null}
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <Skeleton className="h-44" />
              <Skeleton className="h-44" />
              <Skeleton className="h-44" />
            </div>
          ) : items.length === 0 ? (
            <div className="rounded-2xl border border-zinc-200/70 bg-white p-5 text-sm text-zinc-600 dark:border-white/10 dark:bg-zinc-950 dark:text-zinc-400">
              <div className="font-semibold text-zinc-900 dark:text-zinc-100">{t("empty.items.title")}</div>
              <p className="mt-2">{t("empty.items.hint")}</p>
              <div className="mt-4">
                <Button className="min-h-11" onClick={openAdd} disabled={categories.length === 0}>
                  {t("items.addInCard")}
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-7">
              {categories.map((cat) => {
                const list = grouped.groups.get(cat.id) ?? [];
                return (
                  <div key={cat.id} className="space-y-3">
                    <div className="flex items-end justify-between gap-3">
                      <div className="min-w-0">
                        <div className="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">{cat.name}</div>
                        <div className="text-xs text-zinc-500 dark:text-zinc-400">{t("preview.itemCount", { n: list.length })}</div>
                      </div>
                      <Button variant="ghost" size="sm" onClick={() => { setCategoryId(cat.id); openAdd(); }}>
                        {t("items.addShort")}
                      </Button>
                    </div>

                    {list.length === 0 ? (
                      <div className="rounded-2xl border border-zinc-200/70 bg-white p-4 text-sm text-zinc-600 dark:border-white/10 dark:bg-zinc-950 dark:text-zinc-400">
                        {t("empty.categoryItems")}
                      </div>
                    ) : (
                      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        {list.map((item) => {
                          const initials = (item.name.trim()[0] ?? "I").toUpperCase();
                          return (
                            <div
                              key={item.id}
                              className="group flex flex-col gap-3 rounded-2xl border border-zinc-200/70 bg-white p-4 shadow-soft transition hover:-translate-y-0.5 hover:shadow-card dark:border-white/10 dark:bg-zinc-950"
                            >
                              <div className="flex items-start justify-between gap-3">
                                <div className="min-w-0">
                                  <div className="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                                    {item.name}
                                  </div>
                                  <div className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                                    {formatPrice(item.price)}
                                  </div>
                                </div>
                                <Toggle
                                  checked={item.available}
                                  onChange={() => toggleAvailability(item)}
                                  label={t("items.toggleForName", { name: item.name })}
                                />
                              </div>

                              <div className="flex items-center gap-3">
                                <div className="h-14 w-14 shrink-0 overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-50 dark:border-white/10 dark:bg-white/10">
                                  {item.imageUrl ? (
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img src={item.imageUrl} alt="" className="h-full w-full object-cover" loading="lazy" />
                                  ) : (
                                    <div className="flex h-full w-full items-center justify-center text-sm font-semibold text-zinc-500 dark:text-zinc-300">
                                      {initials}
                                    </div>
                                  )}
                                </div>
                                <div className="min-w-0 flex-1">
                                  <div className="text-xs text-zinc-500 dark:text-zinc-400">{t("items.idLabel")}</div>
                                  <div className="truncate font-mono text-xs text-zinc-700 dark:text-zinc-200">{item.id}</div>
                                </div>
                              </div>

                              <div className="mt-1 flex justify-end gap-2 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100">
                                <Button type="button" variant="ghost" size="sm" onClick={() => openEdit(item)}>
                                  {t("common.edit")}
                                </Button>
                                <Button type="button" variant="danger" size="sm" onClick={() => askDelete(item)}>
                                  {t("common.delete")}
                                </Button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}

              {grouped.uncategorized.length > 0 ? (
                <div className="space-y-3">
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">{t("items.uncategorized")}</div>
                    <div className="text-xs text-zinc-500 dark:text-zinc-400">{t("items.count", { n: grouped.uncategorized.length })}</div>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {grouped.uncategorized.map((item) => (
                      <div
                        key={item.id}
                        className="group flex flex-col gap-3 rounded-2xl border border-zinc-200/70 bg-white p-4 shadow-soft transition hover:-translate-y-0.5 hover:shadow-card dark:border-white/10 dark:bg-zinc-950"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">{item.name}</div>
                            <div className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">{formatPrice(item.price)}</div>
                          </div>
                          <Toggle
                            checked={item.available}
                            onChange={() => toggleAvailability(item)}
                            label={t("items.toggleForName", { name: item.name })}
                          />
                        </div>
                        <div className="mt-1 flex justify-end gap-2 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100">
                          <Button type="button" variant="ghost" size="sm" onClick={() => openEdit(item)}>
                            {t("common.edit")}
                          </Button>
                          <Button type="button" variant="danger" size="sm" onClick={() => askDelete(item)}>
                            {t("common.delete")}
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          )}
        </CardContent>
      </Card>

      <Modal
        open={modalOpen}
        title={editingId ? t("items.modal.editTitle") : t("items.addBtn")}
        description={t("items.modal.desc")}
        onClose={closeModal}
      >
        <form onSubmit={submitItem} className="space-y-3">
          <FloatingInput
            id={`${formId}-name`}
            label={t("common.name")}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder=" "
            autoComplete="off"
          />

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <FloatingInput
                id={`${formId}-price`}
                label={t("items.label.price")}
                value={price}
                onChange={(e) => setPrice(normalizePriceInput(e.target.value))}
                inputMode="decimal"
                placeholder=" "
                autoComplete="off"
              />
              <div className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                {t("items.shownAs", { price: formatPrice(price) })}
              </div>
            </div>

            <SelectField
              label={t("items.label.category")}
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              disabled={categories.length === 0}
            >
              {categories.length === 0 ? (
                <option value="">{t("items.noCategories")}</option>
              ) : (
                categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))
              )}
            </SelectField>
          </div>

          <FloatingInput
            id={`${formId}-image`}
            label={t("items.label.imageUrl")}
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            placeholder=" "
            autoComplete="off"
          />
          <div className="rounded-2xl border border-zinc-200/70 bg-white px-4 py-3 text-sm text-zinc-700 shadow-soft dark:border-white/10 dark:bg-zinc-950 dark:text-zinc-200">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="font-semibold">{t("items.uploadTitle")}</div>
                <div className="mt-0.5 text-xs text-zinc-600 dark:text-zinc-400">{t("items.uploadHint")}</div>
              </div>
              <input type="file" accept="image/*" onChange={onPickImageFile} disabled={uploadingImage || !activeMenu?.id} />
            </div>
          </div>
          {uxMode === "basic" ? <ContextTip>{t("ux.tip.items.image")}</ContextTip> : null}

          <div className="flex items-center justify-between gap-3 rounded-2xl border border-zinc-200/70 bg-white px-4 py-3 dark:border-white/10 dark:bg-zinc-950">
            <div>
              <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{t("items.availability")}</div>
              <div className="text-xs text-zinc-600 dark:text-zinc-400">{t("items.availabilityHint")}</div>
            </div>
            <Toggle checked={available} onChange={setAvailable} label={t("items.toggleAria")} />
          </div>

          <div className="flex flex-wrap gap-2 pt-2">
            <Button type="submit" disabled={!canSubmit || uploadingImage || submittingItem} loading={submittingItem}>
              {editingId ? t("common.save") : t("items.addBtn")}
            </Button>
            <Button type="button" variant="ghost" onClick={closeModal}>
              {t("common.cancel")}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={confirmDeleteOpen}
        title={t("items.deleteTitle")}
        description={t("items.deleteDesc")}
        onClose={() => setConfirmDeleteOpen(false)}
      >
        <div className="space-y-4">
          <div className="rounded-2xl border border-zinc-200/70 bg-white px-4 py-3 text-sm text-zinc-700 dark:border-white/10 dark:bg-zinc-950 dark:text-zinc-200">
            {t("items.deletePrefix")}{" "}
            <span className="font-semibold">{pendingDelete?.name || t("common.item")}</span>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="danger" type="button" onClick={deleteItem} disabled={!pendingDelete?.id || loading}>
              {t("common.delete")}
            </Button>
            <Button variant="ghost" type="button" onClick={() => setConfirmDeleteOpen(false)} disabled={loading}>
              {t("common.cancel")}
            </Button>
          </div>
        </div>
      </Modal>

      <UpgradeModal
        open={upgradeOpen}
        onClose={() => setUpgradeOpen(false)}
        title={t("items.upgradeTitle")}
        description={t("items.upgradeDesc")}
        benefits={[t("items.upgrade.b0"), t("items.upgrade.b1"), t("items.upgrade.b2")]}
        ctaPlan="pro"
      />

      <Modal
        open={importOpen}
        title={t("items.import.title")}
        description={t("items.import.desc")}
        onClose={() => {
          if (importingCsv) return;
          setImportOpen(false);
          setCsvFile(null);
        }}
      >
        <div className="space-y-4">
          <div className="rounded-2xl border border-zinc-200/70 bg-white px-4 py-3 text-xs text-zinc-600 dark:border-white/10 dark:bg-zinc-950 dark:text-zinc-300">
            <div className="font-semibold text-zinc-900 dark:text-zinc-100">{t("items.import.columnsTitle")}</div>
            <div className="mt-1">{t("items.import.columnsHint")}</div>
            <div className="mt-2 rounded-lg bg-zinc-100 px-2 py-1 font-mono text-[11px] text-zinc-800 dark:bg-zinc-900 dark:text-zinc-200">
              category,name,price,image,available
            </div>
            <div className="mt-3">
              <Button type="button" variant="ghost" size="sm" onClick={downloadCsvTemplate}>
                {t("items.import.downloadTemplate")}
              </Button>
            </div>
          </div>

          <input
            type="file"
            accept=".csv,text/csv"
            disabled={importingCsv}
            onChange={(e) => setCsvFile(e.target.files?.[0] ?? null)}
          />

          <div className="flex flex-wrap gap-2">
            <Button type="button" onClick={importCsv} disabled={!csvFile || importingCsv} loading={importingCsv}>
              {t("items.import.submit")}
            </Button>
            <Button
              type="button"
              variant="ghost"
              disabled={importingCsv}
              onClick={() => {
                setImportOpen(false);
                setCsvFile(null);
              }}
            >
              {t("common.cancel")}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

