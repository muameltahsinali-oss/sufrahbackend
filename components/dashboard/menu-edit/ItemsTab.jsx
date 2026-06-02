"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import { useMenuStore } from "../../../store/menuStore";
import { useMenuContext } from "../../../store/menuContext";
import { Button } from "../../../components/ui/Button";
import { Card, CardContent, CardHeader } from "../../../components/ui/Card";
import { FloatingInput } from "../../../components/ui/FloatingInput";
import { Modal } from "../../../components/ui/Modal";
import { Skeleton } from "../../../components/ui/Skeleton";
import { Switch } from "../../../components/ui/Switch";
import { cn } from "../../../components/ui/cn";
import { useToastStore } from "../../../components/ui/toastStore";
import { menuApi } from "../../../features/menu/menu.api";
import { useUserPlanStore } from "../../../store/userPlanStore";
import { canAddItem, effectivePlan, PLAN_LIMITS } from "../../../lib/permissions";
import UpgradeModal from "../../../components/saas/UpgradeModal";
import { normalizeMenuSettings } from "../../../lib/menuSettings";
import { formatMenuCurrency } from "../../../lib/currencyFormat";
import { useI18n } from "../../../lib/i18n/useI18n";
import { useDashboardUxStore } from "../../../store/dashboardUxStore";
import ContextTip from "../../../components/dashboard/ContextTip";
import OptionGroupsBuilder from "../../../components/dashboard/OptionGroupsBuilder";
import VoiceMenuInputPanel from "../../../components/dashboard/VoiceMenuInputPanel";
import AiCatalogReviewModal from "../../../components/dashboard/AiCatalogReviewModal";
import { mergeAiIdentityIntoSettings, normalizeAiCatalog, parseAiWithFallback } from "../../../lib/ai/menuParseUtils";

function normalizePriceInput(value) {
  const cleaned = value.replace(/[^\d.]/g, "");
  const parts = cleaned.split(".");
  if (parts.length <= 1) return cleaned;
  return `${parts[0]}.${parts.slice(1).join("")}`;
}

function normalizeOptionGroupsInput(groups) {
  if (!Array.isArray(groups)) return [];
  return groups.map((group, groupIndex) => {
    const kind = group?.kind === "preference" ? "preference" : "option";
    const preferenceInputType = kind === "preference" ? (group?.preference_input_type || "single") : null;
    const options = Array.isArray(group?.options) ? group.options : [];
    const normalizedGroup = {
      ...(group?.id ? { id: Number(group.id) } : {}),
      name: String(group?.name ?? "").trim(),
      kind,
      required: Boolean(group?.required),
      min_select: Math.max(0, Number(group?.min_select ?? (group?.required ? 1 : 0))),
      max_select: Math.max(1, Number(group?.max_select ?? 1)),
      sort_order: Number(group?.sort_order ?? groupIndex),
      options:
        kind === "preference" && preferenceInputType === "text"
          ? []
          : options.map((option, optionIndex) => ({
              ...(option?.id ? { id: Number(option.id) } : {}),
              name: String(option?.name ?? "").trim(),
              value: String(option?.value ?? "").trim() || null,
              price_delta: kind === "preference" ? 0 : Math.max(0, Number(option?.price_delta ?? 0)),
              available: option?.available !== false,
              sort_order: Number(option?.sort_order ?? optionIndex),
            })),
    };
    if (kind === "preference") {
      normalizedGroup.preference_key = String(group?.preference_key ?? "").trim();
      normalizedGroup.preference_input_type = preferenceInputType;
      if (preferenceInputType === "text") {
        normalizedGroup.preference_max_length = Math.max(1, Number(group?.preference_max_length ?? 250));
      }
    }
    return normalizedGroup;
  });
}

function validateOptionGroupsInput(groups) {
  for (const group of groups) {
    if (!group.name) return "Each group needs a name.";
    if (group.max_select < group.min_select) return `Max select must be >= min select for ${group.name}.`;
    if (group.kind === "option" && (!Array.isArray(group.options) || group.options.length === 0)) {
      return `Option group ${group.name} needs at least one option.`;
    }
    if (group.kind === "preference") {
      if ((group.preference_input_type ?? "single") === "text") continue;
      if (!Array.isArray(group.options) || group.options.length === 0) {
        return `Preference group ${group.name} needs at least one choice.`;
      }
    }
    if ((group.options ?? []).some((option) => !option.name)) {
      return `Each option in ${group.name} needs a name.`;
    }
  }
  return "";
}

async function uploadItemImage({ menuId, file }) {
  const form = new FormData();
  form.set("kind", "item");
  form.set("file", file);
  const json = await menuApi.uploadMenuAsset(menuId, form);
  return json?.data?.url || "";
}

function ItemCompactRow({ item, initials, formatPrice, t, toggleAvailability, openEdit, askDelete }) {
  return (
    <div className="group flex flex-col gap-2 rounded-2xl border border-zinc-200/70 bg-white p-3 shadow-soft transition hover:border-zinc-300/80 sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:py-2.5">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <div className="h-11 w-11 shrink-0 overflow-hidden rounded-xl border border-zinc-200 bg-zinc-50">
          {item.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={item.imageUrl} alt="" className="h-full w-full object-cover" loading="lazy" />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-xs font-semibold text-zinc-500">
              {initials}
            </div>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-semibold text-zinc-900">{item.name}</div>
          <div className="mt-0.5 flex flex-wrap items-baseline gap-x-2 text-xs text-zinc-500">
            <span>{formatPrice(item.price)}</span>
            <span className="font-mono text-[11px] text-zinc-400 tabular-nums" title={t("items.idLabel")}>
              #{item.id}
            </span>
          </div>
        </div>
      </div>
      <div className="flex w-full flex-wrap items-center justify-between gap-2 border-t border-zinc-100 pt-2 sm:w-auto sm:border-t-0 sm:pt-0">
        <Switch
          checked={item.available}
          onChange={() => toggleAvailability(item)}
          label={t("items.toggleForName", { name: item.name })}
        />
        <div className="flex items-center gap-2">
          <Button type="button" variant="ghost" size="sm" onClick={() => openEdit(item)}>
            {t("common.edit")}
          </Button>
          <Button type="button" variant="danger" size="sm" onClick={() => askDelete(item)}>
            {t("common.delete")}
          </Button>
        </div>
      </div>
    </div>
  );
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
        )}
      >
        {children}
      </select>
      <label className="pointer-events-none absolute left-3 top-2 text-xs font-semibold text-zinc-500">
        {label}
      </label>
      <svg
        viewBox="0 0 24 24"
        className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500"
        fill="none"
        aria-hidden="true"
      >
        <path d="M7 10l5 5 5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    </div>
  );
}

export default function ItemsTab({ embedded = false }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { t, locale } = useI18n();
  const pushToast = useToastStore((s) => s.push);
  const hydrated = useMenuContext((s) => s.hydrated);
  const activeMenu = useMenuContext((s) => s.activeMenu);
  const hydrate = useMenuContext((s) => s.hydrate);
  const setActiveMenu = useMenuContext((s) => s.setActiveMenu);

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

  useEffect(() => {
    if (searchParams?.get("focus") !== "prices") return;
    requestAnimationFrame(() => {
      document.getElementById("menu-items-prices-focus")?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }, [searchParams]);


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
  const addCategoryToStore = useMenuStore((s) => s.addCategory);
  const editCategoryInStore = useMenuStore((s) => s.editCategory);
  const deleteCategoryFromStore = useMenuStore((s) => s.deleteCategory);

  const planUser = useUserPlanStore((s) => s.user);
  const hydratePlan = useUserPlanStore((s) => s.hydrate);
  const markProgress = useDashboardUxStore((s) => s.markProgress);

  const [modalOpen, setModalOpen] = useState(false);
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState(null);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [contents, setContents] = useState("");
  const [price, setPrice] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [available, setAvailable] = useState(true);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [submittingItem, setSubmittingItem] = useState(false);
  const [optionGroups, setOptionGroups] = useState([]);
  const [optionGroupsError, setOptionGroupsError] = useState("");
  const [importOpen, setImportOpen] = useState(false);
  const [importingCsv, setImportingCsv] = useState(false);
  const [csvFile, setCsvFile] = useState(null);
  const [categoryAddOpen, setCategoryAddOpen] = useState(false);
  const [categoryName, setCategoryName] = useState("");
  const [categoryImageUrl, setCategoryImageUrl] = useState("");
  const [uploadingCategoryImage, setUploadingCategoryImage] = useState(false);
  const [categoryEditingId, setCategoryEditingId] = useState(null);
  const [categoryEditingName, setCategoryEditingName] = useState("");
  const [categoryDeleteOpen, setCategoryDeleteOpen] = useState(false);
  const [pendingCategoryDelete, setPendingCategoryDelete] = useState(null);
  const [voiceImportBusy, setVoiceImportBusy] = useState(false);
  const [voiceModalOpen, setVoiceModalOpen] = useState(false);
  const [voiceModalMode, setVoiceModalMode] = useState("voice");
  const [aiReviewBusy, setAiReviewBusy] = useState(false);
  const [aiReviewOpen, setAiReviewOpen] = useState(false);
  const [aiReviewDraft, setAiReviewDraft] = useState(null);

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

  const lastOpenedEditItemRef = useRef(null);

  useEffect(() => {
    const editItemId = searchParams?.get("editItem");
    
    // Reset the ref if the URL parameter is removed
    if (!editItemId) {
      lastOpenedEditItemRef.current = null;
      return;
    }

    if (items.length === 0) return;

    if (lastOpenedEditItemRef.current !== editItemId) {
      const itemToEdit = items.find((i) => String(i.id) === editItemId);
      if (itemToEdit) {
        lastOpenedEditItemRef.current = editItemId;
        openEdit(itemToEdit);
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams?.get("editItem"), items]);

  function resetForm(next = {}) {
    setName(next.name ?? "");
    setDescription(next.description ?? "");
    setContents(next.contents ?? "");
    setPrice(next.price ?? "");
    setCategoryId(next.categoryId ?? (categories[0]?.id ?? ""));
    setImageUrl(next.imageUrl ?? "");
    setAvailable(next.available ?? true);
    setOptionGroups(normalizeOptionGroupsInput(next.optionGroups ?? []));
    setOptionGroupsError("");
  }

  function openCategoryAdd() {
    setCategoryName("");
    setCategoryImageUrl("");
    setCategoryAddOpen(true);
  }

  function openAdd() {
    const gate = canAddItem(planUser, items.length);
    if (!gate.allowed) {
      setUpgradeOpen(true);
      return;
    }
    setEditingId(null);
    resetForm({ name: "", description: "", contents: "", price: "", imageUrl: "", available: true });
    setModalOpen(true);
  }

  function openEdit(item) {
    setEditingId(item.id);
    resetForm({
      name: item.name,
      description: item.description ?? "",
      contents: item.contents ?? "",
      price: String(item.price),
      categoryId: item.categoryId,
      imageUrl: item.imageUrl ?? "",
      available: item.available,
      optionGroups: item.optionGroups ?? [],
    });
    setModalOpen(true);
  }

  function closeModal() {
    setModalOpen(false);
    setEditingId(null);
    if (searchParams?.has("editItem")) {
      const newParams = new URLSearchParams(searchParams.toString());
      newParams.delete("editItem");
      router.replace(`?${newParams.toString()}`, { scroll: false });
    }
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
      const normalizedOptionGroups = normalizeOptionGroupsInput(optionGroups);
      const optionErr = validateOptionGroupsInput(normalizedOptionGroups);
      if (optionErr) {
        setOptionGroupsError(optionErr);
        return;
      }
      setOptionGroupsError("");
      if (editingId) {
        await editItemInStore(editingId, {
          name: trimmedName,
          description: description.trim(),
          contents: contents.trim(),
          price: numericPrice,
          categoryId,
          imageUrl: imageUrl.trim(),
          available,
          optionGroups: normalizedOptionGroups,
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
          description: description.trim(),
          contents: contents.trim(),
          price: numericPrice,
          categoryId,
          imageUrl: imageUrl.trim(),
          available,
          optionGroups: normalizedOptionGroups,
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
      "category,name,description,contents,price,image,available",
      "Burgers,Classic Burger,Flame grilled burger,\"Beef patty\\nCheddar\\nPickles\",8.5,,true",
      "Burgers,Cheese Burger,Double cheese favorite,\"Beef patty\\nDouble cheese\\nSpecial sauce\",9.0,https://example.com/cheese-burger.jpg,1",
      "Drinks,Cola,Refreshing soda,\"Carbonated water\\nSugar\",1.5,,yes",
    ].join("\n");

    const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.setAttribute("download", "tawlah-import-template.csv");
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

  async function onPickCategoryImageFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      if (!activeMenu?.id) throw new Error(t("items.err.selectMenu"));
      setUploadingCategoryImage(true);
      const form = new FormData();
      form.set("kind", "category");
      form.set("file", file);
      const json = await menuApi.uploadMenuAsset(activeMenu.id, form);
      const url = json?.data?.url || "";
      setCategoryImageUrl(url);
      pushToast({ title: t("items.toast.uploaded"), message: t("cat.toast.imageUpdated"), variant: "success" });
    } catch (err) {
      pushToast({ title: t("items.toast.uploadFail"), message: err?.message || t("dash.home.tryAgain"), variant: "danger" });
    } finally {
      setUploadingCategoryImage(false);
      e.target.value = "";
    }
  }

  async function createCategory(e) {
    e.preventDefault();
    const trimmed = categoryName.trim();
    if (!trimmed) return;
    await addCategoryToStore(trimmed, categoryImageUrl.trim() || null);
    pushToast({ title: t("dash.home.saved"), message: t("cat.toast.added"), variant: "success" });
    setCategoryName("");
    setCategoryImageUrl("");
    setCategoryAddOpen(false);
  }

  function startCategoryEdit(category) {
    setCategoryEditingId(category.id);
    setCategoryEditingName(category.name || "");
    setCategoryImageUrl(category.imageUrl || "");
  }

  async function saveCategoryEdit() {
    const trimmed = categoryEditingName.trim();
    if (!categoryEditingId || !trimmed) return;
    await editCategoryInStore(categoryEditingId, trimmed, categoryImageUrl.trim() || null);
    pushToast({ title: t("dash.home.saved"), message: t("cat.toast.saved"), variant: "success" });
    setCategoryEditingId(null);
    setCategoryEditingName("");
    setCategoryImageUrl("");
  }

  function askDeleteCategory(category) {
    setPendingCategoryDelete(category);
    setCategoryDeleteOpen(true);
  }

  async function confirmDeleteCategory() {
    if (!pendingCategoryDelete?.id) return;
    await deleteCategoryFromStore(pendingCategoryDelete.id);
    pushToast({ title: t("dash.home.deleted"), message: pendingCategoryDelete.name, variant: "success" });
    setCategoryDeleteOpen(false);
    setPendingCategoryDelete(null);
  }

  async function applyAiCatalogToCurrentMenu(catalog, { applyIdentity = true } = {}) {
    if (!activeMenu?.id) return;
    const aiCategories = Array.isArray(catalog?.categories) ? catalog.categories : [];
    if (!aiCategories.length) throw new Error(t("ai.onboarding.err.emptyCatalog"));

    const existingCategoryByName = new Map(
      categories.map((cat) => [String(cat?.name || "").trim().toLowerCase(), Number(cat.id)]),
    );
    const existingItemByCategoryName = new Map();
    for (const item of items) {
      const categoryName = String(categoryById.get(item.categoryId)?.name || "").trim().toLowerCase();
      if (!categoryName) continue;
      const itemName = String(item?.name || "").trim().toLowerCase();
      if (!itemName) continue;
      if (!existingItemByCategoryName.has(categoryName)) existingItemByCategoryName.set(categoryName, new Set());
      existingItemByCategoryName.get(categoryName).add(itemName);
    }

    let createdCategories = 0;
    let createdItems = 0;
    let skippedItems = 0;

    for (const category of aiCategories) {
      const categoryName = String(category?.name || "").trim();
      if (!categoryName) continue;
      const key = categoryName.toLowerCase();
      let categoryId = existingCategoryByName.get(key) ?? null;
      if (!categoryId) {
        const createdCategoryJson = await menuApi.createCategory(activeMenu.id, { name: categoryName });
        const createdCategory = createdCategoryJson?.data;
        if (!createdCategory?.id) continue;
        categoryId = Number(createdCategory.id);
        existingCategoryByName.set(key, categoryId);
        createdCategories += 1;
      }

      if (!existingItemByCategoryName.has(key)) {
        existingItemByCategoryName.set(key, new Set());
      }
      const seenItemNames = existingItemByCategoryName.get(key);
      const aiItems = Array.isArray(category?.items) ? category.items : [];
      for (const item of aiItems) {
        const itemName = String(item?.name || "").trim();
        const itemPrice = Number(item?.price);
        if (!itemName || !Number.isFinite(itemPrice) || itemPrice < 0) continue;
        const itemKey = itemName.toLowerCase();
        if (seenItemNames.has(itemKey)) {
          skippedItems += 1;
          continue;
        }
        await menuApi.createItem(activeMenu.id, {
          category_id: categoryId,
          name: itemName,
          price: itemPrice,
          available: true,
        });
        seenItemNames.add(itemKey);
        createdItems += 1;
      }
    }

    if (applyIdentity) {
      const currentSettings =
        activeMenu?.settings && typeof activeMenu.settings === "object" ? activeMenu.settings : {};
      const mergedSettings = mergeAiIdentityIntoSettings(currentSettings, catalog?.identity);
      const updatedMenuJson = await menuApi.updateMenu(activeMenu.id, { settings: mergedSettings });
      const updatedMenu = updatedMenuJson?.data && typeof updatedMenuJson.data === "object"
        ? { ...activeMenu, ...updatedMenuJson.data, settings: updatedMenuJson.data.settings ?? mergedSettings }
        : { ...activeMenu, settings: mergedSettings };
      setActiveMenu(updatedMenu);
    }

    await fetchMenu();
    setVoiceModalOpen(false);
    setAiReviewOpen(false);
    setAiReviewDraft(null);
    pushToast({
      title: t("items.voice.importSuccessTitle"),
      message:
        (Number(catalog?.estimatedCount) || 0) > 0
          ? t("items.voice.importEstimatedMsg", {
              categories: createdCategories,
              items: createdItems,
              estimated: Number(catalog?.estimatedCount) || 0,
            })
          : t("items.voice.importSuccessMsg", { categories: createdCategories, items: createdItems }),
      variant: "success",
    });
    if (skippedItems > 0) {
      pushToast({
        title: t("items.voice.duplicatesTitle"),
        message: t("items.voice.duplicatesMsg", { count: skippedItems }),
        variant: "default",
      });
    }
  }

  async function submitVoiceIntent(transcript) {
    if (!activeMenu?.id || voiceImportBusy) return;
    setVoiceImportBusy(true);
    try {
      const parsedJson = await parseAiWithFallback(
        (nextTranscript) =>
          menuApi.parseMenuWithAi({
            transcript: nextTranscript,
            locale: locale === "ar" ? "ar" : "en",
          }),
        { transcript, locale: locale === "ar" ? "ar" : "en" },
      );
      const normalized = normalizeAiCatalog(parsedJson?.data, { transcript });
      await applyAiCatalogToCurrentMenu(normalized, { applyIdentity: false });
    } catch (err) {
      pushToast({
        title: t("items.voice.importFailTitle"),
        message: err?.message || t("ai.onboarding.errorMsg"),
        variant: "danger",
      });
    } finally {
      setVoiceImportBusy(false);
    }
  }

  async function submitPhotoIntent(files, hint = "") {
    if (!activeMenu?.id || voiceImportBusy) return;
    setVoiceImportBusy(true);
    try {
      const form = new FormData();
      for (const file of files.slice(0, 6)) form.append("images", file);
      if (hint) form.set("hint", hint);
      form.set("locale", locale === "ar" ? "ar" : "en");
      const parsedJson = await menuApi.parseMenuPhotoWithAi(form);
      const normalized = normalizeAiCatalog(parsedJson?.data, { transcript: hint });
      if (!normalized.categories.length) throw new Error(t("ai.onboarding.err.emptyCatalog"));
      setAiReviewDraft(normalized);
      setAiReviewOpen(true);
    } catch (err) {
      pushToast({
        title: t("items.voice.importFailTitle"),
        message: err?.message || t("ai.onboarding.errorMsg"),
        variant: "danger",
      });
    } finally {
      setVoiceImportBusy(false);
    }
  }

  async function submitReviewImport(reviewDraft) {
    if (aiReviewBusy) return;
    setAiReviewBusy(true);
    try {
      await applyAiCatalogToCurrentMenu(reviewDraft, { applyIdentity: reviewDraft?.applyIdentity });
    } finally {
      setAiReviewBusy(false);
    }
  }

  return (
    <div className="space-y-6 [color-scheme:light]">
      {hydrated && !activeMenu ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          {t("items.selectMenu")}
        </div>
      ) : null}
      <div id="menu-items-prices-focus" className="scroll-mt-24" />
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        {!embedded ? (
          <div className="min-w-0">
            <h1 className="truncate text-xl font-semibold tracking-tight text-zinc-900">{t("dash.nav.categories")} + {t("dash.nav.items")}</h1>
            <p className="mt-1 text-sm text-zinc-600">
              {t("items.subtitle")}{" "}
              <span className="text-zinc-500">
                {t("items.planLine", { current: items.length, max: maxItems.toLocaleString() })}
              </span>
            </p>
          </div>
        ) : (
          <div className="min-w-0 text-xs text-zinc-500 sm:pt-1">
            {t("items.planLine", { current: items.length, max: maxItems.toLocaleString() })}
          </div>
        )}
      </div>

      {activeMenu?.id ? <ContextTip>{t("ux.tip.items.csv")}</ContextTip> : null}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {/* Card 1: Voice */}
        <button
          type="button"
          disabled={loading || (hydrated && !activeMenu)}
          onClick={() => {
            setVoiceModalMode("voice");
            setVoiceModalOpen(true);
          }}
          className="group relative flex flex-col items-center justify-center gap-3 rounded-2xl border border-zinc-200/70 bg-white p-6 shadow-soft transition-all hover:border-zinc-300 hover:shadow-md disabled:opacity-60 disabled:hover:border-zinc-200/70 disabled:hover:shadow-soft"
        >
          <div className="rounded-xl bg-zinc-100 p-3 text-zinc-700 transition-colors group-hover:bg-zinc-200">
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" aria-hidden="true">
              <path d="M12 5a3 3 0 0 1 3 3v4a3 3 0 1 1-6 0V8a3 3 0 0 1 3-3Z" stroke="currentColor" strokeWidth="2" />
              <path d="M7 11v1a5 5 0 0 0 10 0v-1M12 17v2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </div>
          <div className="text-sm font-semibold text-zinc-900">{t("items.voice.title")}</div>
        </button>

        {/* Card 2: Photo */}
        <button
          type="button"
          disabled={loading || (hydrated && !activeMenu) || voiceImportBusy}
          onClick={() => {
            setVoiceModalMode("photo");
            setVoiceModalOpen(true);
          }}
          className="group relative flex flex-col items-center justify-center gap-3 rounded-2xl border border-zinc-200/70 bg-white p-6 shadow-soft transition-all hover:border-zinc-300 hover:shadow-md disabled:opacity-60 disabled:hover:border-zinc-200/70 disabled:hover:shadow-soft"
        >
          <div className="rounded-xl bg-red-50 p-3 text-red-600 transition-colors group-hover:bg-red-100">
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" aria-hidden="true">
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2" stroke="currentColor" strokeWidth="2"/>
              <circle cx="8.5" cy="8.5" r="1.5" fill="currentColor"/>
              <path d="M21 15l-5-5L5 21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <div className="text-sm font-semibold text-zinc-900">{t("items.voice.photo.label")}</div>
        </button>

        {/* Card 3: CSV */}
        <button
          type="button"
          disabled={loading || (hydrated && !activeMenu)}
          onClick={() => setImportOpen(true)}
          className="group relative flex flex-col items-center justify-center gap-3 rounded-2xl border border-zinc-200/70 bg-white p-6 shadow-soft transition-all hover:border-zinc-300 hover:shadow-md disabled:opacity-60 disabled:hover:border-zinc-200/70 disabled:hover:shadow-soft"
        >
          <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600 transition-colors group-hover:bg-emerald-100">
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" aria-hidden="true">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M14 2v6h6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M8 13h8M8 17h8M8 9h2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <div className="text-sm font-semibold text-zinc-900">{t("items.import.cta")}</div>
        </button>

        {/* Card 4: Manual */}
        <button
          type="button"
          disabled={loading || (hydrated && !activeMenu) || categories.length === 0}
          onClick={openAdd}
          className="group relative flex flex-col items-center justify-center gap-3 rounded-2xl border border-zinc-200/70 bg-white p-6 shadow-soft transition-all hover:border-zinc-300 hover:shadow-md disabled:opacity-60 disabled:hover:border-zinc-200/70 disabled:hover:shadow-soft"
        >
          <div className="rounded-xl bg-blue-50 p-3 text-blue-600 transition-colors group-hover:bg-blue-100">
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" aria-hidden="true">
              <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <div className="text-sm font-semibold text-zinc-900">{t("items.addBtn")}</div>
        </button>
      </div>

      {error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      ) : null}

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-3">
            <div className="text-sm font-semibold text-zinc-900">
              {t("items.allItems")}{" "}
              <span className="ml-2 rounded-full border border-zinc-200/70 bg-white px-2 py-0.5 text-xs font-semibold text-zinc-700">
                {items.length}
              </span>
            </div>
            <div className="flex items-center gap-2">
              {categories.length === 0 ? (
                <Button variant="primary" size="sm" onClick={openCategoryAdd}>
                  {t("items.createCatsFirst")}
                </Button>
              ) : (
                <Button variant="secondary" size="sm" onClick={openCategoryAdd} disabled={loading || (hydrated && !activeMenu)}>
                  {t("cat.add")}
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-2">
              <Skeleton className="h-[4.5rem]" />
              <Skeleton className="h-[4.5rem]" />
              <Skeleton className="h-[4.5rem]" />
            </div>
          ) : items.length === 0 ? (
            <div className="rounded-2xl border border-zinc-200/70 bg-white p-5 text-sm text-zinc-600">
              <div className="font-semibold text-zinc-900">{t("empty.items.title")}</div>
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
                      <div className="flex items-center gap-3 min-w-0">
                        {cat.imageUrl ? (
                          <div className="h-10 w-10 shrink-0 overflow-hidden rounded-xl border border-zinc-200 bg-zinc-50">
                            <img src={cat.imageUrl} alt="" className="h-full w-full object-cover" loading="lazy" />
                          </div>
                        ) : null}
                        <div className="min-w-0">
                          <div className="truncate text-sm font-semibold text-zinc-900">{cat.name}</div>
                          <div className="text-xs text-zinc-500">{t("preview.itemCount", { n: list.length })}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <Button variant="ghost" size="sm" onClick={() => { setCategoryId(cat.id); openAdd(); }}>
                          {t("items.addShort")}
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => startCategoryEdit(cat)}>
                          {t("common.edit")}
                        </Button>
                        <Button variant="danger" size="sm" onClick={() => askDeleteCategory(cat)}>
                          {t("common.delete")}
                        </Button>
                      </div>
                    </div>

                    {list.length === 0 ? (
                      <div className="rounded-2xl border border-zinc-200/70 bg-white p-4 text-sm text-zinc-600">
                        {t("empty.categoryItems")}
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {list.map((item) => {
                          const initials = (item.name.trim()[0] ?? "I").toUpperCase();
                          return (
                            <ItemCompactRow
                              key={item.id}
                              item={item}
                              initials={initials}
                              formatPrice={formatPrice}
                              t={t}
                              toggleAvailability={toggleAvailability}
                              openEdit={openEdit}
                              askDelete={askDelete}
                            />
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
                    <div className="truncate text-sm font-semibold text-zinc-900">{t("items.uncategorized")}</div>
                    <div className="text-xs text-zinc-500">{t("items.count", { n: grouped.uncategorized.length })}</div>
                  </div>
                  <div className="space-y-2">
                    {grouped.uncategorized.map((item) => {
                      const initials = (item.name.trim()[0] ?? "I").toUpperCase();
                      return (
                        <ItemCompactRow
                          key={item.id}
                          item={item}
                          initials={initials}
                          formatPrice={formatPrice}
                          t={t}
                          toggleAvailability={toggleAvailability}
                          openEdit={openEdit}
                          askDelete={askDelete}
                        />
                      );
                    })}
                  </div>
                </div>
              ) : null}
            </div>
          )}
        </CardContent>
      </Card>
      <div className="rounded-2xl border border-dashed border-zinc-300 bg-white p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-sm font-semibold text-zinc-900">{t("cat.add")}</div>
            <div className="text-xs text-zinc-600">Keep items organized by creating categories here directly.</div>
          </div>
          <Button type="button" variant="secondary" onClick={openCategoryAdd}>
            {t("cat.add")}
          </Button>
        </div>
      </div>

      <Modal
        open={voiceModalOpen}
        title={t("items.voice.modalTitle")}
        description={t("items.voice.modalDesc")}
        onClose={() => {
          if (voiceImportBusy) return;
          setVoiceModalOpen(false);
        }}
      >
        <VoiceMenuInputPanel
          key={voiceModalMode}
          busy={voiceImportBusy}
          locale={locale}
          initialMode={voiceModalMode}
          onSubmitTranscript={submitVoiceIntent}
          onSubmitPhotos={submitPhotoIntent}
          copy={{
            hero: t("items.voice.hero"),
            stateProcessing: t("ai.onboarding.state.processing"),
            stateListening: t("ai.onboarding.state.listening"),
            stateIdle: t("ai.onboarding.state.idle"),
            modeVoice: t("ai.onboarding.mode.voice"),
            modeText: t("ai.onboarding.mode.text"),
            modePhoto: t("ai.onboarding.mode.photo"),
            voiceNotSupported: t("ai.onboarding.voice.notSupported"),
            voiceStart: t("ai.onboarding.voice.start"),
            voiceStop: t("ai.onboarding.voice.stop"),
            voiceHint: t("items.voice.hint"),
            voiceErrPermission: t("ai.onboarding.voice.errPermission"),
            voiceErrNoSpeech: t("ai.onboarding.voice.errNoSpeech"),
            voiceErrGeneric: t("ai.onboarding.voice.errGeneric"),
            intentLabel: t("items.voice.intentLabel"),
            intentPlaceholder: t("items.voice.intentPlaceholder"),
            submit: t("items.voice.submit"),
            photoLabel: t("items.voice.photo.label"),
            photoSelected: t("items.voice.photo.selected"),
            photoHintLabel: t("items.voice.photo.hintLabel"),
            photoHintPlaceholder: t("items.voice.photo.hintPlaceholder"),
            photoHint: t("items.voice.photo.hint"),
            submitPhoto: t("items.voice.photo.submit"),
            clear: t("common.clear"),
          }}
        />
      </Modal>
      {aiReviewOpen ? (
        <AiCatalogReviewModal
          key={`items-review-${String(aiReviewDraft?.menuNameSuggestion || "")}-${Number(aiReviewDraft?.categories?.length || 0)}`}
          open={aiReviewOpen}
          busy={aiReviewBusy}
          catalog={aiReviewDraft}
          title={t("ai.review.title")}
          description={t("ai.review.desc")}
          copy={{
            menuName: t("ai.review.menuName"),
            applyIdentity: t("ai.review.applyIdentity"),
            primaryColor: t("ai.review.primaryColor"),
            secondaryColor: t("ai.review.secondaryColor"),
            accentColor: t("ai.review.accentColor"),
            fontFamily: t("ai.review.fontFamily"),
            removeCategory: t("ai.review.removeCategory"),
            removeItem: t("ai.review.removeItem"),
            cancel: t("common.cancel"),
            confirm: t("ai.review.confirmImport"),
          }}
          onClose={() => {
            if (aiReviewBusy) return;
            setAiReviewOpen(false);
            setAiReviewDraft(null);
          }}
          onConfirm={submitReviewImport}
        />
      ) : null}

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

          <div className="space-y-1">
            <label htmlFor={`${formId}-description`} className="text-xs font-semibold text-zinc-600">
              {t("items.label.description")}
            </label>
            <textarea
              id={`${formId}-description`}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 shadow-sm outline-none transition focus:border-zinc-300 focus:ring-2 focus:ring-zinc-900/10"
              placeholder={t("items.placeholder.description")}
            />
          </div>

          <div className="space-y-1">
            <label htmlFor={`${formId}-contents`} className="text-xs font-semibold text-zinc-600">
              {t("items.label.contents")}
            </label>
            <textarea
              id={`${formId}-contents`}
              value={contents}
              onChange={(e) => setContents(e.target.value)}
              rows={4}
              className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 shadow-sm outline-none transition focus:border-zinc-300 focus:ring-2 focus:ring-zinc-900/10"
              placeholder={t("items.placeholder.contents")}
            />
          </div>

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
              <div className="mt-1 text-xs text-zinc-500">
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
          <div className="rounded-2xl border border-zinc-200/70 bg-white px-4 py-3 text-sm text-zinc-700 shadow-soft">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="font-semibold">{t("items.uploadTitle")}</div>
                <div className="mt-0.5 text-xs text-zinc-600">{t("items.uploadHint")}</div>
              </div>
              <input type="file" accept="image/*" onChange={onPickImageFile} disabled={uploadingImage || !activeMenu?.id} />
            </div>
          </div>
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-zinc-200/70 bg-white px-4 py-3">
            <div>
              <div className="text-sm font-semibold text-zinc-900">{t("items.availability")}</div>
              <div className="text-xs text-zinc-600">{t("items.availabilityHint")}</div>
            </div>
            <Switch checked={available} onChange={setAvailable} label={t("items.toggleAria")} />
          </div>

          <div className="space-y-1.5">
            <OptionGroupsBuilder value={optionGroups} onChange={setOptionGroups} />
            {optionGroupsError ? <div className="text-xs text-red-600">{optionGroupsError}</div> : null}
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
          <div className="rounded-2xl border border-zinc-200/70 bg-white px-4 py-3 text-sm text-zinc-700">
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
          <div className="rounded-2xl border border-zinc-200/70 bg-white px-4 py-3 text-xs text-zinc-600">
            <div className="font-semibold text-zinc-900">{t("items.import.columnsTitle")}</div>
            <div className="mt-1">{t("items.import.columnsHint")}</div>
            <div className="mt-2 rounded-lg bg-zinc-100 px-2 py-1 font-mono text-[11px] text-zinc-800">
              category,name,description,contents,price,image,available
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

      <Modal
        title={t("cat.addModalTitle")}
        description={t("cat.addModalDesc")}
        open={categoryAddOpen}
        onClose={() => setCategoryAddOpen(false)}
      >
        <form onSubmit={createCategory} className="space-y-3">
          <FloatingInput
            id={`${formId}-new-category`}
            label={t("cat.name")}
            value={categoryName}
            onChange={(e) => setCategoryName(e.target.value)}
            placeholder=" "
            autoComplete="off"
          />
          <FloatingInput
            id={`${formId}-new-category-image`}
            label={t("cat.imageUrl")}
            value={categoryImageUrl}
            onChange={(e) => setCategoryImageUrl(e.target.value)}
            placeholder=" "
            autoComplete="off"
          />
          <div className="rounded-2xl border border-zinc-200/70 bg-white px-4 py-3 text-sm text-zinc-700 shadow-soft">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="font-semibold">{t("cat.uploadTitle")}</div>
                <div className="mt-0.5 text-xs text-zinc-600">{t("cat.uploadHint")}</div>
              </div>
              <input type="file" accept="image/*" onChange={onPickCategoryImageFile} disabled={uploadingCategoryImage || !activeMenu?.id} />
            </div>
          </div>
          <div className="flex flex-wrap gap-2 pt-2">
            <Button type="submit" disabled={!categoryName.trim() || uploadingCategoryImage || loading}>
              {t("common.add")}
            </Button>
            <Button type="button" variant="ghost" onClick={() => setCategoryAddOpen(false)} disabled={loading}>
              {t("common.cancel")}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        title={t("common.edit")}
        description={t("cat.name")}
        open={Boolean(categoryEditingId)}
        onClose={() => {
          setCategoryEditingId(null);
          setCategoryEditingName("");
          setCategoryImageUrl("");
        }}
      >
        <div className="space-y-3">
          <FloatingInput
            id={`${formId}-edit-category`}
            label={t("cat.name")}
            value={categoryEditingName}
            onChange={(e) => setCategoryEditingName(e.target.value)}
            placeholder=" "
            autoComplete="off"
          />
          <FloatingInput
            id={`${formId}-edit-category-image`}
            label={t("cat.imageUrl")}
            value={categoryImageUrl}
            onChange={(e) => setCategoryImageUrl(e.target.value)}
            placeholder=" "
            autoComplete="off"
          />
          <div className="rounded-2xl border border-zinc-200/70 bg-white px-4 py-3 text-sm text-zinc-700 shadow-soft">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="font-semibold">{t("cat.uploadTitle")}</div>
                <div className="mt-0.5 text-xs text-zinc-600">{t("cat.uploadHint")}</div>
              </div>
              <input type="file" accept="image/*" onChange={onPickCategoryImageFile} disabled={uploadingCategoryImage || !activeMenu?.id} />
            </div>
          </div>
          <div className="flex flex-wrap gap-2 pt-2">
            <Button type="button" onClick={saveCategoryEdit} disabled={!categoryEditingName.trim() || uploadingCategoryImage || loading}>
              {t("common.save")}
            </Button>
            <Button type="button" variant="ghost" onClick={() => {
              setCategoryEditingId(null);
              setCategoryEditingName("");
              setCategoryImageUrl("");
            }}>
              {t("common.cancel")}
            </Button>
          </div>
        </div>
      </Modal>

      <Modal
        title={t("cat.deleteTitle")}
        description={t("cat.deleteDesc")}
        open={categoryDeleteOpen}
        onClose={() => setCategoryDeleteOpen(false)}
      >
        <div className="space-y-4">
          <div className="rounded-2xl border border-zinc-200/70 bg-white px-4 py-3 text-sm text-zinc-700">
            {t("cat.deleting")} <span className="font-semibold">{pendingCategoryDelete?.name || t("cat.title")}</span>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="danger" type="button" onClick={confirmDeleteCategory} disabled={!pendingCategoryDelete?.id || loading}>
              {t("common.delete")}
            </Button>
            <Button variant="ghost" type="button" onClick={() => setCategoryDeleteOpen(false)} disabled={loading}>
              {t("common.cancel")}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

