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
import { canAddItem } from "../../../lib/permissions";
import UpgradeModal from "../../../components/saas/UpgradeModal";
import { normalizeMenuSettings } from "../../../lib/menuSettings";
import { formatMenuCurrency } from "../../../lib/currencyFormat";
import { useI18n } from "../../../lib/i18n/useI18n";
import { useDashboardUxStore } from "../../../store/dashboardUxStore";
import CatalogToolbar from "./CatalogToolbar";
import BulkDiscountPanel from "./BulkDiscountPanel";
import CatalogImportHeroes from "./CatalogImportHeroes";
import FloatingBulkBar from "./FloatingBulkBar";
import ItemCatalogTable from "./ItemCatalogTable";
import OptionGroupsBuilder from "../../../components/dashboard/OptionGroupsBuilder";
import LocaleContentTabs from "../../../components/dashboard/LocaleContentTabs";
import TranslationReferencePanel from "../../../components/dashboard/TranslationReferencePanel";
import { translateMenuContent } from "../../../features/menu/menuTranslate.api";
import {
  compactTranslationsForApi,
  mergeIncomingTranslations,
  emptyTranslations,
  emptyNameTranslations,
  normalizeTranslations,
  normalizeNameTranslations,
  patchTranslationLocale,
  patchNameTranslation,
  readTranslationFields,
  readNameTranslation,
  syncPrimaryIntoTranslations,
  syncPrimaryNameIntoTranslations,
  translationCoverage,
  localeTranslationStatus,
  localeNameStatus,
  entityNeedsTranslation,
} from "../../../lib/menu/translationsEditor";
import VoiceMenuInputPanel from "../../../components/dashboard/VoiceMenuInputPanel";
import AiCatalogReviewModal from "../../../components/dashboard/AiCatalogReviewModal";
import {
  buildAiItemCreatePayload,
  mergeAiIdentityIntoSettings,
  normalizeAiCatalog,
  parseAiWithFallback,
} from "../../../lib/ai/menuParseUtils";
import {
  backfillMenuPlaceholderImages,
  enrichAiCatalogWithPlaceholderImages,
} from "../../../lib/ai/attachPlaceholderImages";
import { withPlaceholderImagesWork } from "../../../lib/ai/placeholderImagesProgress";
import { isStockPlaceholderImage } from "../../../lib/ai/placeholderImages.shared";
import { applyItemSaleDiscount, clearItemSaleDiscount } from "../../../lib/menu/bulkPriceAdjust";
import { downloadMenuCsv } from "../../../lib/menu/csvExport";
import { hasItemSale, getSaleDiscountPercent, isBrokenSaleItem, hasDiscountState, isCollapsedMenuPrice, readCompareAtPrice } from "../../../lib/menu/itemPricing";
import { normalizeOptionGroupsForApi, validateOptionGroupsInput } from "../../../lib/menu/optionGroups";
import { toStoredAssetRef } from "../../../lib/api/assetUrl";

function normalizePriceInput(value) {
  const cleaned = value.replace(/[^\d.]/g, "");
  const parts = cleaned.split(".");
  if (parts.length <= 1) return cleaned;
  return `${parts[0]}.${parts.slice(1).join("")}`;
}

const normalizeOptionGroupsInput = normalizeOptionGroupsForApi;

function syncOptionGroupsPrimaryLocale(groups, primaryLocale) {
  const primary = String(primaryLocale || "ar");
  return (Array.isArray(groups) ? groups : []).map((group) => {
    const gTranslations = syncPrimaryNameIntoTranslations(group?.translations, group?.name ?? "", primary);
    const options = Array.isArray(group?.options)
      ? group.options.map((opt) => ({
          ...opt,
          translations: syncPrimaryNameIntoTranslations(opt?.translations, opt?.name ?? "", primary),
        }))
      : [];
    return { ...group, translations: gTranslations, options };
  });
}

function applyOptionGroupTranslations(groups, aiGroups) {
  if (!Array.isArray(aiGroups) || !aiGroups.length) return groups;
  return (Array.isArray(groups) ? groups : []).map((group, gi) => {
    const row = aiGroups.find((r) => Number(r.index) === gi) ?? aiGroups[gi];
    if (!row) return group;
    let next = { ...group };
    if (row.translations && typeof row.translations === "object") {
      next.translations = { ...(group.translations || {}) };
      for (const [loc, bucket] of Object.entries(row.translations)) {
        if (bucket?.name) next.translations[loc] = { ...(next.translations[loc] || {}), name: bucket.name };
      }
    }
    const opts = Array.isArray(group.options) ? group.options : [];
    const aiOpts = Array.isArray(row.options) ? row.options : [];
    next.options = opts.map((opt, oi) => {
      const oRow = aiOpts.find((r) => Number(r.index) === oi) ?? aiOpts[oi];
      if (!oRow?.translations) return opt;
      const ot = { ...(opt.translations || {}) };
      for (const [loc, bucket] of Object.entries(oRow.translations)) {
        if (bucket?.name) ot[loc] = { ...(ot[loc] || {}), name: bucket.name };
      }
      return { ...opt, translations: ot };
    });
    return next;
  });
}

async function uploadItemImage({ menuId, file }) {
  const form = new FormData();
  form.set("kind", "item");
  form.set("file", file);
  const json = await menuApi.uploadMenuAsset(menuId, form);
  return toStoredAssetRef(
    json?.data?.path ? `/storage/${String(json.data.path).replace(/^\/+/, "")}` : json?.data?.url,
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

  const menuLanguages = useMemo(
    () =>
      normalizeMenuSettings(
        activeMenu?.settings && typeof activeMenu.settings === "object" ? activeMenu.settings : {},
      ).languages,
    [activeMenu?.settings],
  );

  const contentParseLocale = useMemo(() => {
    const p = menuLanguages.primary;
    return p === "en" || p === "ku" ? p : "ar";
  }, [menuLanguages.primary]);

  const [contentLocale, setContentLocale] = useState(menuLanguages.primary);
  const [translations, setTranslations] = useState(() => emptyTranslations());
  const [translatingItem, setTranslatingItem] = useState(false);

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
  const editItemPricingInStore = useMenuStore((s) => s.editItemPricing);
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
  const [compareAtPrice, setCompareAtPrice] = useState("");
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
  const [categoryTranslations, setCategoryTranslations] = useState(() => emptyNameTranslations());
  const [categoryContentLocale, setCategoryContentLocale] = useState(menuLanguages.primary);
  const [translatingCategory, setTranslatingCategory] = useState(false);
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
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedItemIds, setSelectedItemIds] = useState(() => new Set());
  const [bulkBusy, setBulkBusy] = useState(false);
  const [deleteAllOpen, setDeleteAllOpen] = useState(false);
  const [deleteSelectedOpen, setDeleteSelectedOpen] = useState(false);
  const [discountScope, setDiscountScope] = useState("all");
  const [discountMode, setDiscountMode] = useState("percent");
  const [discountValue, setDiscountValue] = useState("");
  const [discountCategoryId, setDiscountCategoryId] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [translationFilter, setTranslationFilter] = useState("all");
  const [collapsedCategoryIds, setCollapsedCategoryIds] = useState(() => new Set());

  useEffect(() => {
    ensureLoaded();
  }, [ensureLoaded]);

  useEffect(() => {
    if (!categories.length) return;
    setDiscountCategoryId((current) => current || categories[0]?.id || "");
  }, [categories]);

  useEffect(() => {
    if (selectedItemIds.size > 0) {
      setDiscountScope("selected");
      return;
    }
    setDiscountScope((current) => (current === "selected" ? "all" : current));
  }, [selectedItemIds.size]);

  const placeholderBackfillRef = useRef("");
  useEffect(() => {
    if (!activeMenu?.id || loading) return;
    const menuKey = String(activeMenu.id);
    if (placeholderBackfillRef.current === menuKey) return;
    placeholderBackfillRef.current = menuKey;
    backfillMenuPlaceholderImages(activeMenu.id, { refreshStock: true })
      .then((count) => {
        if (count > 0) fetchMenu();
      })
      .catch(() => {});
  }, [activeMenu?.id, loading, fetchMenu]);

  useEffect(() => {
    hydratePlan();
  }, [hydratePlan]);

  useEffect(() => {
    setContentLocale((cur) => (menuLanguages.enabled.includes(cur) ? cur : menuLanguages.primary));
    setCategoryContentLocale((cur) => (menuLanguages.enabled.includes(cur) ? cur : menuLanguages.primary));
  }, [menuLanguages.primary, menuLanguages.enabled]);

  const formatCoverageBadge = useCallback(
    (entity) => {
      const { missing } = translationCoverage(entity, menuLanguages.enabled, menuLanguages.primary);
      if (!missing.length) return null;
      return missing.map((loc) => loc.toUpperCase()).join(" · ");
    },
    [menuLanguages.enabled, menuLanguages.primary],
  );

  const formatCategoryCoverageBadge = useCallback(
    (entity) => {
      const { missing } = translationCoverage(entity, menuLanguages.enabled, menuLanguages.primary, ["name"]);
      if (!missing.length) return null;
      return missing.map((loc) => loc.toUpperCase()).join(" · ");
    },
    [menuLanguages.enabled, menuLanguages.primary],
  );

  const itemMatchesTranslationFilter = useCallback(
    (item) => {
      if (menuLanguages.enabled.length < 2 || translationFilter === "all") return true;
      if (translationFilter === "missing") {
        return entityNeedsTranslation(item, menuLanguages.enabled, menuLanguages.primary);
      }
      const { missing } = translationCoverage(item, menuLanguages.enabled, menuLanguages.primary);
      return missing.includes(translationFilter);
    },
    [menuLanguages.enabled, menuLanguages.primary, translationFilter],
  );

  const itemLocaleStatuses = useMemo(() => {
    const merged = patchTranslationLocale(translations, contentLocale, { name, description, contents });
    const statuses = {};
    for (const loc of menuLanguages.enabled) {
      statuses[loc] = localeTranslationStatus({ translations: merged }, loc, menuLanguages.primary);
    }
    return statuses;
  }, [translations, contentLocale, name, description, contents, menuLanguages.enabled, menuLanguages.primary]);

  const editingItem = useMemo(() => {
    if (!editingId) return null;
    return items.find((i) => String(i.id) === String(editingId)) ?? null;
  }, [items, editingId]);

  const primaryReferenceFields = useMemo(() => {
    const merged = patchTranslationLocale(translations, contentLocale, { name, description, contents });
    const columnFallback = editingItem
      ? {
          name: editingItem.name ?? "",
          description: editingItem.description ?? "",
          contents: editingItem.contents ?? "",
        }
      : contentLocale === menuLanguages.primary
        ? { name, description, contents }
        : { name: "", description: "", contents: "" };
    return readTranslationFields(merged, menuLanguages.primary, columnFallback);
  }, [translations, contentLocale, name, description, contents, menuLanguages.primary, editingItem]);

  const itemFormId = `${formId}-item-form`;

  const categoryLocaleStatuses = useMemo(() => {
    const merged = patchNameTranslation(categoryTranslations, categoryContentLocale, categoryEditingName || categoryName);
    const statuses = {};
    for (const loc of menuLanguages.enabled) {
      statuses[loc] = localeNameStatus({ translations: merged }, loc, menuLanguages.primary);
    }
    return statuses;
  }, [categoryTranslations, categoryContentLocale, categoryEditingName, categoryName, menuLanguages.enabled, menuLanguages.primary]);

  const categoryPrimaryName = useMemo(() => {
    const merged = patchNameTranslation(categoryTranslations, categoryContentLocale, categoryEditingName || categoryName);
    return readNameTranslation(merged, menuLanguages.primary, categoryEditingName || categoryName);
  }, [categoryTranslations, categoryContentLocale, categoryEditingName, categoryName, menuLanguages.primary]);

  const categoryById = useMemo(() => {
    const map = new Map();
    for (const c of categories) map.set(c.id, c);
    return map;
  }, [categories]);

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

  function switchContentLocale(nextLocale) {
    const patched = patchTranslationLocale(translations, contentLocale, { name, description, contents });
    const fields = readTranslationFields(patched, nextLocale, { name, description, contents });
    setTranslations(patched);
    setContentLocale(nextLocale);
    setName(fields.name);
    setDescription(fields.description);
    setContents(fields.contents);
  }

  function switchCategoryContentLocale(nextLocale) {
    const patched = patchNameTranslation(categoryTranslations, categoryContentLocale, categoryName);
    const nextName = readNameTranslation(patched, nextLocale, categoryName);
    setCategoryTranslations(patched);
    setCategoryContentLocale(nextLocale);
    setCategoryName(nextName);
  }

  async function translateCurrentItemWithAi() {
    const primary = menuLanguages.primary;
    const targets = menuLanguages.enabled.filter((l) => l !== primary);
    if (!targets.length) return;
    setTranslatingItem(true);
    try {
      const patched = patchTranslationLocale(translations, contentLocale, { name, description, contents });
      const synced = syncPrimaryIntoTranslations(
        patched,
        { name, description, contents },
        primary,
      );
      const source = readTranslationFields(synced, primary, { name, description, contents });
      const data = await translateMenuContent({
        scope: "item",
        source_locale: primary,
        target_locales: targets,
        entity: source,
      });
      const next = normalizeTranslations(synced);
      for (const loc of targets) {
        if (data?.translations?.[loc]) {
          next[loc] = { ...(next[loc] || {}), ...data.translations[loc] };
        }
      }
      setTranslations(next);
      if (contentLocale !== primary && data?.translations?.[contentLocale]) {
        const fields = data.translations[contentLocale];
        if (fields.name) setName(fields.name);
        if (fields.description != null) setDescription(fields.description);
        if (fields.contents != null) setContents(fields.contents);
      }
      if (optionGroups.length) {
        const ogData = await translateMenuContent({
          scope: "option_groups",
          source_locale: primary,
          target_locales: targets,
          option_groups: syncOptionGroupsPrimaryLocale(optionGroups, primary),
        });
        setOptionGroups((prev) => applyOptionGroupTranslations(prev, ogData?.option_groups));
      }
      pushToast({ title: t("menuLanguages.translateDone"), variant: "success" });
    } catch (err) {
      pushToast({ title: t("menuLanguages.translating"), message: err?.message, variant: "danger" });
    } finally {
      setTranslatingItem(false);
    }
  }

  async function translateItemField(field) {
    const primary = menuLanguages.primary;
    const targets = menuLanguages.enabled.filter((l) => l !== primary);
    if (!targets.length || !field) return;
    setTranslatingItem(true);
    try {
      const patched = patchTranslationLocale(translations, contentLocale, { name, description, contents });
      const synced = syncPrimaryIntoTranslations(patched, { name, description, contents }, primary);
      const source = readTranslationFields(synced, primary, { name, description, contents });
      const data = await translateMenuContent({
        scope: "item_field",
        source_locale: primary,
        target_locales: targets,
        fields: [field],
        entity: source,
      });
      const next = normalizeTranslations(synced);
      for (const loc of targets) {
        const val = data?.translations?.[loc]?.[field];
        if (typeof val === "string" && val.trim()) {
          next[loc] = { ...(next[loc] || {}), [field]: val };
        }
      }
      setTranslations(next);
      if (contentLocale !== primary) {
        const fields = readTranslationFields(next, contentLocale, { name, description, contents });
        if (field === "name" && fields.name) setName(fields.name);
        if (field === "description" && fields.description != null) setDescription(fields.description);
        if (field === "contents" && fields.contents != null) setContents(fields.contents);
      }
      pushToast({ title: t("menuLanguages.translateDone"), variant: "success" });
    } catch (err) {
      pushToast({ title: t("menuLanguages.translating"), message: err?.message, variant: "danger" });
    } finally {
      setTranslatingItem(false);
    }
  }

  async function translateSelectedItems() {
    const primary = menuLanguages.primary;
    const targets = menuLanguages.enabled.filter((l) => l !== primary);
    if (!targets.length || !selectedItemIds.size || !activeMenu?.id) return;
    setBulkBusy(true);
    try {
      const selected = items.filter((it) => selectedItemIds.has(it.id));
      for (const item of selected) {
        const data = await translateMenuContent({
          scope: "item",
          source_locale: primary,
          target_locales: targets,
          entity: {
            name: item.name,
            description: item.description ?? "",
            contents: item.contents ?? "",
          },
        });
        const merged = mergeIncomingTranslations(item.translations, data?.translations, primary);
        const payload = {
          name: item.name,
          description: item.description ?? "",
          contents: item.contents ?? "",
          translations: compactTranslationsForApi(merged),
        };
        if (item.optionGroups?.length) {
          const ogData = await translateMenuContent({
            scope: "option_groups",
            source_locale: primary,
            target_locales: targets,
            option_groups: syncOptionGroupsPrimaryLocale(item.optionGroups, primary),
          });
          payload.option_groups = normalizeOptionGroupsForApi(
            applyOptionGroupTranslations(item.optionGroups, ogData?.option_groups),
          );
        }
        await menuApi.updateItem(activeMenu.id, item.id, payload);
      }
      await fetchMenu();
      pushToast({
        title: t("menuLanguages.translateDone"),
        message: t("items.bulk.translateSelected"),
        variant: "success",
      });
      exitSelectionMode();
    } catch (err) {
      pushToast({ title: t("menuLanguages.aiError"), message: err?.message, variant: "danger" });
    } finally {
      setBulkBusy(false);
    }
  }

  function resetForm(next = {}) {
    const primary = menuLanguages.primary;
    const normalized = normalizeTranslations(next.translations ?? {});
    const fields = readTranslationFields(normalized, primary, {
      name: next.name ?? "",
      description: next.description ?? "",
      contents: next.contents ?? "",
    });
    const seeded = syncPrimaryIntoTranslations(normalized, fields, primary);
    setContentLocale(primary);
    setTranslations(seeded);
    setName(fields.name);
    setDescription(fields.description);
    setContents(fields.contents);
    setPrice(next.price ?? "");
    setCompareAtPrice(
      next.compareAtPrice === null || next.compareAtPrice === undefined || next.compareAtPrice === ""
        ? ""
        : String(next.compareAtPrice),
    );
    setCategoryId(next.categoryId ?? (categories[0]?.id ?? ""));
    setImageUrl(next.imageUrl ?? "");
    setAvailable(next.available ?? true);
    setOptionGroups(normalizeOptionGroupsInput(next.optionGroups ?? []));
    setOptionGroupsError("");
  }

  function openCategoryAdd() {
    setCategoryName("");
    setCategoryTranslations(emptyNameTranslations());
    setCategoryContentLocale(menuLanguages.primary);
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
    resetForm({ name: "", description: "", contents: "", price: "", compareAtPrice: "", imageUrl: "", available: true });
    setModalOpen(true);
  }

  function openEdit(item) {
    setEditingId(item.id);
    resetForm({
      name: item.name,
      description: item.description ?? "",
      contents: item.contents ?? "",
      translations: item.translations ?? {},
      price: String(item.price),
      compareAtPrice: item.compareAtPrice ?? "",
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
    e?.preventDefault?.();
    const primary = menuLanguages.primary;
    const mergedTranslations = patchTranslationLocale(translations, contentLocale, {
      name: name.trim(),
      description,
      contents,
    });
    const columnFallback = editingItem
      ? {
          name: editingItem.name ?? "",
          description: editingItem.description ?? "",
          contents: editingItem.contents ?? "",
        }
      : contentLocale === primary
        ? { name: name.trim(), description, contents }
        : { name: "", description: "", contents: "" };
    const primaryFields = readTranslationFields(mergedTranslations, primary, columnFallback);
    const trimmedPrimaryName = primaryFields.name.trim();
    const numericPrice = Number(price);
    const numericCompareAt = compareAtPrice.trim() === "" ? null : Number(compareAtPrice);

    if (!trimmedPrimaryName) {
      pushToast({ title: t("common.save"), message: t("items.save.missingPrimaryName"), variant: "danger" });
      return;
    }
    if (!Number.isFinite(numericPrice) || numericPrice < 0) {
      pushToast({ title: t("common.save"), message: t("items.save.invalidPrice"), variant: "danger" });
      return;
    }
    if (numericCompareAt !== null && (!Number.isFinite(numericCompareAt) || numericCompareAt < numericPrice)) {
      pushToast({ title: t("common.save"), message: t("items.save.invalidCompareAt"), variant: "danger" });
      return;
    }
    if (!categoryId) {
      pushToast({ title: t("common.save"), message: t("items.label.category"), variant: "danger" });
      return;
    }

    setSubmittingItem(true);
    try {
      const normalizedOptionGroups = normalizeOptionGroupsInput(
        syncOptionGroupsPrimaryLocale(optionGroups, menuLanguages.primary),
      );
      const optionErr = validateOptionGroupsInput(normalizedOptionGroups);
      if (optionErr) {
        setOptionGroupsError(optionErr);
        pushToast({ title: t("common.save"), message: optionErr, variant: "danger" });
        return;
      }
      setOptionGroupsError("");
      const syncedTranslations = compactTranslationsForApi(
        syncPrimaryIntoTranslations(mergedTranslations, primaryFields, primary),
      );
      if (editingId) {
        await editItemInStore(String(editingId), {
          name: trimmedPrimaryName,
          description: String(primaryFields.description ?? "").trim(),
          contents: String(primaryFields.contents ?? "").trim(),
          translations: syncedTranslations,
          price: numericPrice,
          compareAtPrice: numericCompareAt,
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
          name: trimmedPrimaryName,
          description: String(primaryFields.description ?? "").trim(),
          contents: String(primaryFields.contents ?? "").trim(),
          translations: syncedTranslations,
          price: numericPrice,
          compareAtPrice: numericCompareAt,
          categoryId,
          imageUrl: imageUrl.trim(),
          available,
          optionGroups: normalizedOptionGroups,
        });
        markProgress("firstItemAdded");
        pushToast({ title: t("dash.home.saved"), message: t("items.toast.added"), variant: "success" });
      }

      closeModal();
    } catch (err) {
      pushToast({
        title: t("common.save"),
        message: err?.message || t("dash.home.tryAgain"),
        variant: "danger",
      });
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
      "category,name,description,contents,price,compare_at_price,image,available",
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
    Boolean(primaryReferenceFields.name.trim()) &&
    Boolean(categoryId) &&
    categories.length > 0 &&
    Number.isFinite(Number(price)) &&
    Number(price) >= 0;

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

  const catalogStats = useMemo(
    () => ({
      categories: categories.length,
      items: items.length,
      unavailable: items.filter((item) => !item.available).length,
      onSale: items.filter((item) => hasItemSale(item)).length,
      missingImages: items.filter(
        (item) => !String(item?.imageUrl || "").trim() || isStockPlaceholderImage(item?.imageUrl),
      ).length,
    }),
    [categories.length, items],
  );

  const normalizedSearch = searchQuery.trim().toLowerCase();

  const filteredCatalog = useMemo(() => {
    function matchesItem(item) {
      if (normalizedSearch) {
        const haystack = [item.name, item.description, item.contents]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(normalizedSearch)) return false;
      }
      return itemMatchesTranslationFilter(item);
    }

    const groups = new Map();
    for (const category of categories) {
      const list = (grouped.groups.get(category.id) ?? []).filter(matchesItem);
      if (list.length) groups.set(category.id, list);
    }
    const uncategorized = grouped.uncategorized.filter(matchesItem);
    return { groups, uncategorized };
  }, [categories, grouped, normalizedSearch, itemMatchesTranslationFilter]);

  function toggleCategoryCollapsed(categoryId) {
    setCollapsedCategoryIds((prev) => {
      const next = new Set(prev);
      if (next.has(categoryId)) next.delete(categoryId);
      else next.add(categoryId);
      return next;
    });
  }

  function enterSelectionMode() {
    setSelectionMode(true);
  }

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
      const url = toStoredAssetRef(
        json?.data?.path ? `/storage/${String(json.data.path).replace(/^\/+/, "")}` : json?.data?.url,
      );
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
    const primary = menuLanguages.primary;
    const patched = patchNameTranslation(categoryTranslations, categoryContentLocale, categoryName);
    const trimmed = readNameTranslation(patched, primary, categoryName).trim();
    if (!trimmed) {
      pushToast({ title: t("common.save"), message: t("items.save.missingPrimaryName"), variant: "danger" });
      return;
    }
    const synced = syncPrimaryNameIntoTranslations(patched, trimmed, primary);
    await addCategoryToStore(trimmed, categoryImageUrl.trim() || null, compactTranslationsForApi(synced));
    pushToast({ title: t("dash.home.saved"), message: t("cat.toast.added"), variant: "success" });
    setCategoryName("");
    setCategoryTranslations(emptyNameTranslations());
    setCategoryImageUrl("");
    setCategoryAddOpen(false);
  }

  function startCategoryEdit(category) {
    const primary = menuLanguages.primary;
    const normalized = normalizeNameTranslations(category?.translations ?? {});
    const name = readNameTranslation(normalized, primary, category?.name || "");
    setCategoryEditingId(category.id);
    setCategoryEditingName(name);
    setCategoryTranslations(normalized);
    setCategoryContentLocale(primary);
    setCategoryImageUrl(category.imageUrl || "");
  }

  async function translateCategoryWithAi() {
    const primary = menuLanguages.primary;
    const targets = menuLanguages.enabled.filter((l) => l !== primary);
    if (!targets.length) return;
    setTranslatingCategory(true);
    try {
      const patched = patchNameTranslation(categoryTranslations, categoryContentLocale, categoryEditingName || categoryName);
      const synced = syncPrimaryNameIntoTranslations(patched, (categoryEditingName || categoryName).trim(), primary);
      const sourceName = readNameTranslation(synced, primary, categoryEditingName || categoryName).trim();
      const data = await translateMenuContent({
        scope: "category",
        source_locale: primary,
        target_locales: targets,
        entity: { name: sourceName },
      });
      const next = normalizeNameTranslations(synced);
      for (const loc of targets) {
        if (data?.translations?.[loc]?.name) {
          next[loc] = { name: data.translations[loc].name };
        }
      }
      setCategoryTranslations(next);
      if (categoryContentLocale !== primary && data?.translations?.[categoryContentLocale]?.name) {
        setCategoryEditingName(data.translations[categoryContentLocale].name);
        setCategoryName(data.translations[categoryContentLocale].name);
      }
      pushToast({ title: t("menuLanguages.translateDone"), variant: "success" });
    } catch (err) {
      pushToast({ title: t("menuLanguages.translating"), message: err?.message, variant: "danger" });
    } finally {
      setTranslatingCategory(false);
    }
  }

  async function saveCategoryEdit() {
    const primary = menuLanguages.primary;
    const patched = patchNameTranslation(categoryTranslations, categoryContentLocale, categoryEditingName);
    const trimmed = readNameTranslation(patched, primary, categoryEditingName).trim();
    if (!categoryEditingId || !trimmed) {
      pushToast({ title: t("common.save"), message: t("items.save.missingPrimaryName"), variant: "danger" });
      return;
    }
    const synced = syncPrimaryNameIntoTranslations(patched, trimmed, primary);
    await editCategoryInStore(categoryEditingId, trimmed, categoryImageUrl.trim() || null, synced);
    pushToast({ title: t("dash.home.saved"), message: t("cat.toast.saved"), variant: "success" });
    setCategoryEditingId(null);
    setCategoryEditingName("");
    setCategoryTranslations(emptyNameTranslations());
    setCategoryImageUrl("");
  }

  function askDeleteCategory(category) {
    setPendingCategoryDelete(category);
    setCategoryDeleteOpen(true);
  }

  async function confirmDeleteCategory() {
    if (!pendingCategoryDelete?.id) return;
    await deleteCategoryFromStore(pendingCategoryDelete.id);
    await fetchMenu();
    pushToast({ title: t("dash.home.deleted"), message: pendingCategoryDelete.name, variant: "success" });
    setCategoryDeleteOpen(false);
    setPendingCategoryDelete(null);
    setSelectedItemIds(new Set());
  }

  function toggleItemSelection(itemId) {
    setSelectedItemIds((prev) => {
      const next = new Set(prev);
      if (next.has(itemId)) next.delete(itemId);
      else next.add(itemId);
      return next;
    });
  }

  function toggleCategorySelection(categoryId) {
    const categoryItems = (grouped.groups.get(categoryId) ?? []).map((item) => item.id);
    setSelectedItemIds((prev) => {
      const next = new Set(prev);
      const allSelected = categoryItems.length > 0 && categoryItems.every((id) => next.has(id));
      for (const id of categoryItems) {
        if (allSelected) next.delete(id);
        else next.add(id);
      }
      return next;
    });
  }

  function selectAllItems() {
    setSelectedItemIds(new Set(items.map((item) => item.id)));
  }

  function clearSelection() {
    setSelectedItemIds(new Set());
  }

  function exitSelectionMode() {
    setSelectionMode(false);
    clearSelection();
  }

  function exportCurrentMenuCsv() {
    if (!items.length) {
      pushToast({
        title: t("items.import.exportCsv"),
        message: t("items.bulk.discountNoTargets"),
        variant: "default",
      });
      return;
    }
    const slug = String(activeMenu?.slug || activeMenu?.name || "menu")
      .trim()
      .replace(/[^\w\u0600-\u06FF-]+/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "");
    downloadMenuCsv({ categories, items, categoryById }, `${slug || "menu"}-export.csv`);
    pushToast({
      title: t("items.import.exportSuccessTitle"),
      message: t("items.import.exportSuccessMsg", { count: items.length }),
      variant: "success",
    });
  }

  function resolveDiscountTargets() {
    if (discountScope === "selected") {
      return items.filter((item) => selectedItemIds.has(String(item.id)));
    }
    if (discountScope === "category" && discountCategoryId) {
      return items.filter((item) => item.categoryId === discountCategoryId);
    }
    return items;
  }

  async function applyBulkDiscount() {
    const value = Number(discountValue);
    if (!Number.isFinite(value) || value <= 0) return;
    if (discountMode === "percent" && value > 100) return;
    const targets = resolveDiscountTargets();
    if (!targets.length) {
      pushToast({
        title: t("items.bulk.discountTitle"),
        message: t("items.bulk.discountNoTargets"),
        variant: "danger",
      });
      return;
    }

    setBulkBusy(true);
    try {
      const snapshot = targets.map((item) => ({ ...item }));
      try {
        await fetchMenu();
      } catch {
        // Keep working from the snapshot if refresh fails.
      }
      const freshById = new Map(useMenuStore.getState().items.map((item) => [String(item.id), item]));
      const workItems = snapshot.map((item) => ({ ...item, ...(freshById.get(String(item.id)) ?? {}) }));

      let updated = 0;
      for (const item of workItems) {
        const next = applyItemSaleDiscount(item, { mode: discountMode, value });
        const prevPrice = Number(item.price);
        const prevCompare = Number(item.compareAtPrice ?? item.compare_at_price ?? 0) || null;
        const nextPrice = Number(next.price);
        const nextCompare = Number(next.compareAtPrice ?? 0) || null;
        const falseFullOff =
          discountMode === "percent" && value < 100 && getSaleDiscountPercent(item) >= 100;
        const unchanged = nextPrice === prevPrice && nextCompare === prevCompare;
        if (unchanged && !isBrokenSaleItem(item) && !falseFullOff) continue;
        if (discountMode === "percent" && value < 100 && nextPrice <= 0) continue;

        await editItemPricingInStore(item.id, next);
        updated += 1;
      }
      await fetchMenu();
      if (!updated) {
        const corrupted = workItems.every((item) => isCollapsedMenuPrice(item));
        pushToast({
          title: t("items.bulk.discountTitle"),
          message: corrupted
            ? t("items.bulk.discountPricesCorrupted")
            : t("items.bulk.discountNoChanges"),
          variant: "danger",
        });
        return;
      }
      pushToast({
        title: t("items.bulk.discountTitle"),
        message: t("items.bulk.discountSuccess", { count: updated }),
        variant: "success",
      });
      setDiscountValue("");
    } catch (err) {
      pushToast({
        title: t("items.bulk.discountTitle"),
        message: err?.message || t("dash.home.tryAgain"),
        variant: "danger",
      });
    } finally {
      setBulkBusy(false);
    }
  }

  function resolveClearDiscountTargets() {
    if (discountScope === "selected" && selectedItemIds.size) {
      return items.filter((item) => selectedItemIds.has(String(item.id)) && hasDiscountState(item));
    }
    if (discountScope === "category" && discountCategoryId) {
      return items.filter((item) => String(item.categoryId) === String(discountCategoryId) && hasDiscountState(item));
    }
    return items.filter((item) => hasDiscountState(item));
  }

  async function clearBulkDiscount() {
    const targets = resolveClearDiscountTargets();
    if (!targets.length) {
      pushToast({
        title: t("items.bulk.clearDiscount"),
        message: t("items.bulk.discountNoTargets"),
        variant: "danger",
      });
      return;
    }
    setBulkBusy(true);
    try {
      const snapshot = targets.map((item) => ({ ...item }));
      try {
        await fetchMenu();
      } catch {
        // Keep working from the snapshot if refresh fails.
      }
      const freshById = new Map(useMenuStore.getState().items.map((item) => [String(item.id), item]));
      const workItems = snapshot.map((item) => ({ ...item, ...(freshById.get(String(item.id)) ?? {}) }));

      let updated = 0;
      for (const item of workItems) {
        const next = clearItemSaleDiscount(item);
        const prevPrice = Number(item.price);
        const prevCompare = Number(item.compareAtPrice ?? item.compare_at_price ?? 0) || null;
        const nextPrice = Number(next.price);
        const nextCompare = Number(next.compareAtPrice ?? 0) || null;
        if (nextPrice === prevPrice && nextCompare === prevCompare) continue;
        await editItemPricingInStore(item.id, next);
        updated += 1;
      }
      await fetchMenu();
      if (!updated) {
        const hadStoredOriginal = workItems.some((item) => readCompareAtPrice(item));
        pushToast({
          title: t("items.bulk.clearDiscount"),
          message: hadStoredOriginal
            ? t("items.bulk.discountNoChanges")
            : t("items.bulk.clearDiscountNoStoredOriginal"),
          variant: "danger",
        });
        return;
      }
      pushToast({
        title: t("items.bulk.clearDiscount"),
        message: t("items.bulk.clearDiscountSuccess", { count: updated }),
        variant: "success",
      });
    } catch (err) {
      pushToast({
        title: t("items.bulk.clearDiscount"),
        message: err?.message || t("dash.home.tryAgain"),
        variant: "danger",
      });
    } finally {
      setBulkBusy(false);
    }
  }

  async function deleteSelectedItems() {
    const ids = [...selectedItemIds];
    if (!ids.length) return;
    setBulkBusy(true);
    try {
      for (const id of ids) {
        await deleteItemFromStore(id);
      }
      await fetchMenu();
      pushToast({
        title: t("dash.home.deleted"),
        message: t("items.bulk.deleteSelectedSuccess", { count: ids.length }),
        variant: "success",
      });
      setDeleteSelectedOpen(false);
      clearSelection();
    } finally {
      setBulkBusy(false);
    }
  }

  async function deleteEntireCatalog() {
    if (!activeMenu?.id) return;
    const categoryCount = categories.length;
    const itemCount = items.length;
    setBulkBusy(true);
    try {
      for (const category of categories) {
        await deleteCategoryFromStore(category.id);
      }
      for (const item of items.filter((entry) => !entry.categoryId)) {
        await deleteItemFromStore(item.id);
      }
      await fetchMenu();
      pushToast({
        title: t("dash.home.deleted"),
        message: t("items.bulk.deleteAllSuccess", { categories: categoryCount, items: itemCount }),
        variant: "success",
      });
      setDeleteAllOpen(false);
      exitSelectionMode();
    } finally {
      setBulkBusy(false);
    }
  }

  async function maybeTranslateAfterImport(createdCategories, createdItems) {
    const primary = menuLanguages.primary;
    const targets = menuLanguages.enabled.filter((l) => l !== primary);
    const created = Number(createdCategories || 0) + Number(createdItems || 0);
    if (!activeMenu?.id || targets.length < 1 || created < 1) return;
    try {
      const freshCats = useMenuStore.getState().categories;
      const freshItems = useMenuStore.getState().items;
      const data = await translateMenuContent({
        scope: "full_menu",
        source_locale: primary,
        target_locales: targets,
        categories: freshCats.map((c) => ({ id: c.id, name: c.name, translations: c.translations })),
        items: freshItems.map((it) => ({
          id: it.id,
          name: it.name,
          description: it.description,
          contents: it.contents,
          translations: it.translations,
        })),
      });
      for (const cat of data?.categories ?? []) {
        if (!cat?.id || !cat?.translations) continue;
        const source = freshCats.find((c) => String(c.id) === String(cat.id));
        await menuApi.updateCategory(activeMenu.id, cat.id, {
          name: source?.name ?? cat.name,
          translations: cat.translations,
        });
      }
      for (const it of data?.items ?? []) {
        if (!it?.id || !it?.translations) continue;
        const source = freshItems.find((row) => String(row.id) === String(it.id));
        if (!source) continue;
        await menuApi.updateItem(activeMenu.id, it.id, {
          name: source.name,
          description: source.description ?? "",
          contents: source.contents ?? "",
          translations: it.translations,
        });
      }
      await fetchMenu();
      pushToast({ title: t("menuLanguages.translateDone"), message: t("items.import.translateDone"), variant: "success" });
    } catch (err) {
      pushToast({ title: t("menuLanguages.translating"), message: err?.message, variant: "danger" });
    }
  }

  async function uploadCategoryImageInline(category, file) {
    if (!file || !activeMenu?.id) return;
    try {
      setUploadingCategoryImage(true);
      const form = new FormData();
      form.set("kind", "category");
      form.set("file", file);
      const json = await menuApi.uploadMenuAsset(activeMenu.id, form);
      const url = toStoredAssetRef(
        json?.data?.path ? `/storage/${String(json.data.path).replace(/^\/+/, "")}` : json?.data?.url,
      );
      if (!url) throw new Error(t("items.toast.uploadFail"));
      await editCategoryInStore(category.id, category.name, url);
      pushToast({ title: t("items.toast.uploaded"), message: t("cat.toast.imageUpdated"), variant: "success" });
    } catch (err) {
      pushToast({
        title: t("items.toast.uploadFail"),
        message: err?.message || t("dash.home.tryAgain"),
        variant: "danger",
      });
    } finally {
      setUploadingCategoryImage(false);
    }
  }

  async function applyAiCatalogToCurrentMenu(catalog, { applyIdentity = true, attachPlaceholderImages = true } = {}) {
    if (!activeMenu?.id) return;

    const run = async () => {
      const enrichedCatalog = await enrichAiCatalogWithPlaceholderImages(catalog, {
        enabled: attachPlaceholderImages,
        trackProgress: !attachPlaceholderImages,
      });
      const aiCategories = Array.isArray(enrichedCatalog?.categories) ? enrichedCatalog.categories : [];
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
            ...buildAiItemCreatePayload(item),
          });
          seenItemNames.add(itemKey);
          createdItems += 1;
        }
      }

      if (applyIdentity) {
        const currentSettings =
          activeMenu?.settings && typeof activeMenu.settings === "object" ? activeMenu.settings : {};
        const mergedSettings = mergeAiIdentityIntoSettings(currentSettings, enrichedCatalog?.identity);
        const updatedMenuJson = await menuApi.updateMenu(activeMenu.id, { settings: mergedSettings });
        const updatedMenu = updatedMenuJson?.data && typeof updatedMenuJson.data === "object"
          ? { ...activeMenu, ...updatedMenuJson.data, settings: updatedMenuJson.data.settings ?? mergedSettings }
          : { ...activeMenu, settings: mergedSettings };
        setActiveMenu(updatedMenu);
      }

      if (attachPlaceholderImages) {
        await backfillMenuPlaceholderImages(activeMenu.id, {
          refreshStock: true,
          trackProgress: false,
        });
      }
      await fetchMenu();
      await maybeTranslateAfterImport(result?.createdCategories, result?.createdItems);

      return { enrichedCatalog, createdCategories, createdItems, skippedItems };
    };

    const result = attachPlaceholderImages
      ? await withPlaceholderImagesWork(run)
      : await run();

    setVoiceModalOpen(false);
    setAiReviewOpen(false);
    setAiReviewDraft(null);
    pushToast({
      title: t("items.voice.importSuccessTitle"),
      message:
        (Number(result?.enrichedCatalog?.estimatedCount) || 0) > 0
          ? t("items.voice.importEstimatedMsg", {
              categories: result.createdCategories,
              items: result.createdItems,
              estimated: Number(result.enrichedCatalog?.estimatedCount) || 0,
            })
          : t("items.voice.importSuccessMsg", {
              categories: result.createdCategories,
              items: result.createdItems,
            }),
      variant: "success",
    });
    if (Number(result?.enrichedCatalog?.placeholderImageCount) > 0) {
      pushToast({
        title: t("ai.review.placeholderImagesTitle"),
        message: t("ai.review.placeholderImagesMsg", { count: result.enrichedCatalog.placeholderImageCount }),
        variant: "default",
        timeoutMs: 2600,
      });
    }
    if (result.skippedItems > 0) {
      pushToast({
        title: t("items.voice.duplicatesTitle"),
        message: t("items.voice.duplicatesMsg", { count: result.skippedItems }),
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
            locale: contentParseLocale,
          }),
        { transcript, locale: contentParseLocale },
      );
      const normalized = normalizeAiCatalog(parsedJson?.data, { transcript, locale: contentParseLocale });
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
      form.set("locale", contentParseLocale);
      const parsedJson = await menuApi.parseMenuPhotoWithAi(form);
      const normalized = normalizeAiCatalog(parsedJson?.data, { transcript: hint, locale: contentParseLocale });
      if (!normalized.categories.length) throw new Error(t("ai.onboarding.err.emptyCatalog"));
      setAiReviewDraft(normalized);
      setAiReviewOpen(true);
    } catch (err) {
      pushToast({
        title: t("items.voice.photoImportFailTitle"),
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
      await applyAiCatalogToCurrentMenu(reviewDraft, {
        applyIdentity: reviewDraft?.applyIdentity,
        attachPlaceholderImages: reviewDraft?.attachPlaceholderImages !== false,
      });
    } finally {
      setAiReviewBusy(false);
    }
  }

  async function backfillPlaceholderImages() {
    if (!activeMenu?.id || bulkBusy) return;
    setBulkBusy(true);
    try {
      const count = await backfillMenuPlaceholderImages(activeMenu.id, { refreshStock: true });
      await fetchMenu();
      if (count > 0) {
        pushToast({
          title: t("items.import.backfillPlaceholdersSuccessTitle"),
          message: t("items.import.backfillPlaceholdersSuccessMsg", { count }),
          variant: "success",
        });
      } else {
        pushToast({
          title: t("items.import.backfillPlaceholdersSuccessTitle"),
          message: t("items.import.backfillPlaceholdersNone"),
          variant: "default",
        });
      }
    } catch (err) {
      pushToast({
        title: t("items.import.backfillPlaceholdersFailTitle"),
        message: err?.message || t("dash.home.tryAgain"),
        variant: "danger",
      });
    } finally {
      setBulkBusy(false);
    }
  }

  const visibleItemCount =
    [...filteredCatalog.groups.values()].reduce((sum, list) => sum + list.length, 0) + filteredCatalog.uncategorized.length;

  return (
    <div className={cn("space-y-4 [color-scheme:light]", selectionMode ? "pb-28" : "pb-6")}>
      {hydrated && !activeMenu ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          {t("items.selectMenu")}
        </div>
      ) : null}
      <div id="menu-items-prices-focus" className="scroll-mt-24" />
      {!embedded ? (
        <div className="min-w-0">
          <h1 className="truncate text-xl font-semibold tracking-tight text-zinc-900">
            {t("dash.nav.categories")} + {t("dash.nav.items")}
          </h1>
        </div>
      ) : null}

      <CatalogToolbar
        t={t}
        stats={catalogStats}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        disabled={loading || bulkBusy || (hydrated && !activeMenu)}
        canAddItem={categories.length > 0}
        onAddItem={openAdd}
        onAddCategory={openCategoryAdd}
        onImportCsv={() => setImportOpen(true)}
        onExportCsv={exportCurrentMenuCsv}
        onDeleteAll={() => setDeleteAllOpen(true)}
        onBackfillPlaceholders={backfillPlaceholderImages}
        itemsMissingImages={catalogStats.missingImages}
      />

      <CatalogImportHeroes
        t={t}
        disabled={loading || bulkBusy || (hydrated && !activeMenu)}
        voiceBusy={voiceImportBusy}
        onImportVoice={() => {
          setVoiceModalMode("voice");
          setVoiceModalOpen(true);
        }}
        onImportPhoto={() => {
          setVoiceModalMode("photo");
          setVoiceModalOpen(true);
        }}
      />

      {error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      ) : null}

      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-sm font-semibold text-zinc-900">
              {normalizedSearch || translationFilter !== "all" ? t("items.toolbar.searchResults", { count: visibleItemCount }) : t("items.allItems")}
              <span className="ms-2 rounded-full border border-zinc-200/70 bg-white px-2 py-0.5 text-xs font-semibold text-zinc-700">
                {normalizedSearch || translationFilter !== "all" ? visibleItemCount : items.length}
              </span>
            </div>
            {menuLanguages.enabled.length > 1 ? (
              <select
                value={translationFilter}
                onChange={(e) => setTranslationFilter(e.target.value)}
                className="h-9 rounded-lg border border-zinc-200 bg-white px-2 text-xs font-medium text-zinc-700"
                aria-label={t("items.filter.translation.missing")}
              >
                <option value="all">{t("items.filter.translation.all")}</option>
                <option value="missing">{t("items.filter.translation.missing")}</option>
                {menuLanguages.enabled
                  .filter((loc) => loc !== menuLanguages.primary)
                  .map((loc) => (
                    <option key={loc} value={loc}>
                      {t("items.filter.translation.locale", { locale: loc.toUpperCase() })}
                    </option>
                  ))}
              </select>
            ) : null}
          </div>
        </CardHeader>

        {items.length > 0 ? (
          <BulkDiscountPanel
            t={t}
            disabled={loading || bulkBusy || (hydrated && !activeMenu)}
            busy={bulkBusy}
            categories={categories}
            selectionMode={selectionMode}
            onEnterSelectionMode={enterSelectionMode}
            onExitSelectionMode={exitSelectionMode}
            discountScope={discountScope}
            onScopeChange={setDiscountScope}
            discountMode={discountMode}
            onModeChange={setDiscountMode}
            discountValue={discountValue}
            onValueChange={(value) => setDiscountValue(normalizePriceInput(value))}
            discountCategoryId={discountCategoryId}
            onCategoryChange={setDiscountCategoryId}
            selectedCount={selectedItemIds.size}
            onApply={applyBulkDiscount}
            onClear={clearBulkDiscount}
          />
        ) : null}

        <CardContent className={items.length > 0 ? "pt-4" : undefined}>
          {loading ? (
            <div className="space-y-2">
              <Skeleton className="h-10" />
              <Skeleton className="h-12" />
              <Skeleton className="h-12" />
              <Skeleton className="h-12" />
            </div>
          ) : categories.length === 0 ? (
            <div className="rounded-2xl border border-zinc-200/70 bg-white p-5 text-sm text-zinc-600">
              <div className="font-semibold text-zinc-900">{t("items.createCatsFirst")}</div>
              <p className="mt-2">{t("cat.empty")}</p>
              <div className="mt-4">
                <Button className="min-h-11" onClick={openCategoryAdd}>
                  {t("cat.add")}
                </Button>
              </div>
            </div>
          ) : items.length === 0 ? (
            <div className="rounded-2xl border border-zinc-200/70 bg-white p-5 text-sm text-zinc-600">
              <div className="font-semibold text-zinc-900">{t("empty.items.title")}</div>
              <p className="mt-2">{t("empty.items.hint")}</p>
              <div className="mt-4">
                <Button className="min-h-11" onClick={openAdd}>
                  {t("items.addInCard")}
                </Button>
              </div>
            </div>
          ) : visibleItemCount === 0 ? (
            <div className="rounded-2xl border border-zinc-200/70 bg-white p-5 text-sm text-zinc-600">
              <div className="font-semibold text-zinc-900">{t("items.toolbar.noResults")}</div>
            </div>
          ) : (
            <div className="space-y-5">
              {categories.map((cat) => {
                const list = filteredCatalog.groups.get(cat.id) ?? [];
                if (!list.length) return null;
                const collapsed = collapsedCategoryIds.has(cat.id);
                return (
                  <div key={cat.id} className="space-y-2">
                    <div className="flex items-center justify-between gap-3 rounded-xl border border-zinc-200/70 bg-zinc-50/80 px-3 py-2">
                      <div className="flex min-w-0 items-center gap-3">
                        {selectionMode ? (
                          <input
                            type="checkbox"
                            checked={list.length > 0 && list.every((item) => selectedItemIds.has(item.id))}
                            onChange={() => toggleCategorySelection(cat.id)}
                            className="h-4 w-4 shrink-0 rounded border-zinc-300"
                            aria-label={t("items.bulk.selectAll")}
                          />
                        ) : null}
                        <button
                          type="button"
                          onClick={() => toggleCategoryCollapsed(cat.id)}
                          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-600 transition hover:bg-zinc-100"
                          aria-label={collapsed ? t("items.toolbar.expand") : t("items.toolbar.collapse")}
                        >
                          <svg
                            viewBox="0 0 24 24"
                            className={cn("h-4 w-4 transition", collapsed ? "-rotate-90" : "rotate-0")}
                            fill="none"
                            aria-hidden="true"
                          >
                            <path d="M9 6l6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        </button>
                        <label className="relative h-10 w-10 shrink-0 cursor-pointer overflow-hidden rounded-xl border border-zinc-200 bg-white">
                          {cat.imageUrl ? (
                            <img src={cat.imageUrl} alt="" className="h-full w-full object-cover" loading="lazy" />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-[10px] font-semibold text-zinc-400">
                              IMG
                            </div>
                          )}
                          <input
                            type="file"
                            accept="image/*"
                            className="absolute inset-0 cursor-pointer opacity-0"
                            disabled={uploadingCategoryImage || bulkBusy}
                            onChange={(event) => {
                              const file = event.target.files?.[0];
                              void uploadCategoryImageInline(cat, file);
                              event.target.value = "";
                            }}
                          />
                        </label>
                        <div className="min-w-0">
                          <div className="truncate text-sm font-semibold text-zinc-900">{cat.name}</div>
                          <div className="text-xs text-zinc-500">
                            {t("preview.itemCount", { n: list.length })}
                            {formatCategoryCoverageBadge(cat) ? (
                              <span className="ms-2 font-medium text-amber-700">
                                {t("items.translation.missing", { locales: formatCategoryCoverageBadge(cat) })}
                              </span>
                            ) : null}
                          </div>
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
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

                    {!collapsed ? (
                      <ItemCatalogTable
                        items={list}
                        formatPrice={formatPrice}
                        t={t}
                        toggleAvailability={toggleAvailability}
                        openEdit={openEdit}
                        askDelete={askDelete}
                        selectionMode={selectionMode}
                        selectedItemIds={selectedItemIds}
                        onToggleSelect={toggleItemSelection}
                        formatCoverageBadge={menuLanguages.enabled.length > 1 ? formatCoverageBadge : undefined}
                      />
                    ) : null}
                  </div>
                );
              })}

              {filteredCatalog.uncategorized.length > 0 ? (
                <div className="space-y-3">
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold text-zinc-900">{t("items.uncategorized")}</div>
                    <div className="text-xs text-zinc-500">{t("items.count", { n: filteredCatalog.uncategorized.length })}</div>
                  </div>
                  <ItemCatalogTable
                    items={filteredCatalog.uncategorized}
                    formatPrice={formatPrice}
                    t={t}
                    toggleAvailability={toggleAvailability}
                    openEdit={openEdit}
                    askDelete={askDelete}
                    selectionMode={selectionMode}
                    selectedItemIds={selectedItemIds}
                    onToggleSelect={toggleItemSelection}
                    formatCoverageBadge={menuLanguages.enabled.length > 1 ? formatCoverageBadge : undefined}
                  />
                </div>
              ) : null}
            </div>
          )}
        </CardContent>
      </Card>

      <FloatingBulkBar
        open={selectionMode}
        t={t}
        selectedCount={selectedItemIds.size}
        busy={bulkBusy}
        onSelectAll={selectAllItems}
        onDeleteSelected={() => setDeleteSelectedOpen(true)}
        onTranslateSelected={menuLanguages.enabled.length > 1 ? translateSelectedItems : undefined}
        onExit={exitSelectionMode}
      />

      <Modal
        open={voiceModalOpen}
        title={t("items.voice.modalTitle")}
        description={t("items.voice.modalDesc")}
        className="max-w-[min(780px,calc(100%-1rem))]"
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
            heroVoice: t("items.voice.heroVoice"),
            heroText: t("items.voice.heroText"),
            heroPhoto: t("items.voice.heroPhoto"),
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
            voiceErrNetwork: t("ai.onboarding.voice.errNetwork"),
            voiceErrAudioCapture: t("ai.onboarding.voice.errAudioCapture"),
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
          description={t("ai.review.sdesc")}
          copy={{
            menuName: t("ai.review.menuName"),
            applyIdentity: t("ai.review.applyIdentity"),
            attachPlaceholderImages: t("ai.review.attachPlaceholderImages"),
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
        <form id={itemFormId} onSubmit={submitItem} className="space-y-3">
          <LocaleContentTabs
            enabledLocales={menuLanguages.enabled}
            activeLocale={contentLocale}
            primaryLocale={menuLanguages.primary}
            localeStatuses={itemLocaleStatuses}
            onChange={switchContentLocale}
          />
          <div className="flex flex-wrap justify-end gap-2">
            <Button type="button" size="sm" variant="secondary" onClick={translateCurrentItemWithAi} loading={translatingItem} disabled={translatingItem || menuLanguages.enabled.length < 2}>
              {t("menuLanguages.translateItem")}
            </Button>
            {menuLanguages.enabled.length > 1 ? (
              <>
                <Button type="button" size="sm" variant="ghost" onClick={() => translateItemField("name")} disabled={translatingItem}>
                  {t("translation.field.name")}
                </Button>
                <Button type="button" size="sm" variant="ghost" onClick={() => translateItemField("description")} disabled={translatingItem}>
                  {t("translation.field.description")}
                </Button>
                <Button type="button" size="sm" variant="ghost" onClick={() => translateItemField("contents")} disabled={translatingItem}>
                  {t("translation.field.contents")}
                </Button>
              </>
            ) : null}
          </div>
          {contentLocale !== menuLanguages.primary && menuLanguages.enabled.length > 1 ? (
            <TranslationReferencePanel
              primaryLocale={menuLanguages.primary}
              name={primaryReferenceFields.name}
              description={primaryReferenceFields.description}
              contents={primaryReferenceFields.contents}
            />
          ) : null}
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

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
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
            <div>
              <FloatingInput
                id={`${formId}-compare-at`}
                label={t("items.label.compareAtPrice")}
                value={compareAtPrice}
                onChange={(e) => setCompareAtPrice(normalizePriceInput(e.target.value))}
                inputMode="decimal"
                placeholder=" "
                autoComplete="off"
              />
              <div className="mt-1 text-xs text-zinc-500">{t("items.compareAtHint")}</div>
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
            <OptionGroupsBuilder
              value={optionGroups}
              onChange={setOptionGroups}
              basePrice={Number(price) || 0}
              contentLocale={contentLocale}
              primaryLocale={menuLanguages.primary}
              enabledLocales={menuLanguages.enabled}
              onTranslateGroup={async (groupIndex) => {
                const primary = menuLanguages.primary;
                const targets = menuLanguages.enabled.filter((l) => l !== primary);
                if (!targets.length) return;
                const group = optionGroups[groupIndex];
                if (!group) return;
                setTranslatingItem(true);
                try {
                  const ogData = await translateMenuContent({
                    scope: "option_groups",
                    source_locale: primary,
                    target_locales: targets,
                    option_groups: syncOptionGroupsPrimaryLocale([group], primary),
                  });
                  setOptionGroups((prev) => {
                    const aiGroups = ogData?.option_groups;
                    if (!Array.isArray(aiGroups) || !aiGroups.length) return prev;
                    const patched = applyOptionGroupTranslations([prev[groupIndex]], aiGroups);
                    return prev.map((g, i) => (i === groupIndex ? patched[0] : g));
                  });
                  pushToast({ title: t("menuLanguages.translateDone"), variant: "success" });
                } catch (err) {
                  pushToast({ title: t("menuLanguages.aiError"), message: err?.message, variant: "danger" });
                } finally {
                  setTranslatingItem(false);
                }
              }}
            />
            {optionGroupsError ? <div className="text-xs text-red-600">{optionGroupsError}</div> : null}
          </div>

          <div className="sticky bottom-0 -mx-5 mt-2 flex flex-wrap gap-2 border-t border-zinc-200/70 bg-white px-5 py-3">
            <Button
              type="submit"
              form={itemFormId}
              disabled={!canSubmit || uploadingImage || submittingItem}
              loading={submittingItem}
              onClick={() => {
                if (!canSubmit && !submittingItem && !uploadingImage) {
                  pushToast({ title: t("common.save"), message: t("items.save.missingPrimaryName"), variant: "danger" });
                }
              }}
            >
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
        ctaPlan="growth"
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
              category,name,description,contents,price,compare_at_price,image,available
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button type="button" variant="ghost" size="sm" onClick={downloadCsvTemplate}>
                {t("items.import.downloadTemplate")}
              </Button>
              <Button type="button" variant="ghost" size="sm" onClick={exportCurrentMenuCsv} disabled={!items.length || importingCsv}>
                {t("items.import.exportCsv")}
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
          {menuLanguages.enabled.length > 1 ? (
            <>
              <LocaleContentTabs
                enabledLocales={menuLanguages.enabled}
                activeLocale={categoryContentLocale}
                primaryLocale={menuLanguages.primary}
                localeStatuses={categoryLocaleStatuses}
                onChange={switchCategoryContentLocale}
              />
              {categoryContentLocale !== menuLanguages.primary ? (
                <TranslationReferencePanel
                  primaryLocale={menuLanguages.primary}
                  name={categoryPrimaryName}
                  showDescription={false}
                  showContents={false}
                />
              ) : null}
            </>
          ) : null}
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
          {categoryImageUrl ? (
            <div className="h-24 w-24 overflow-hidden rounded-xl border border-zinc-200 bg-zinc-50">
              <img src={categoryImageUrl} alt="" className="h-full w-full object-cover" loading="lazy" />
            </div>
          ) : null}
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
          {menuLanguages.enabled.length > 1 ? (
            <>
              <LocaleContentTabs
                enabledLocales={menuLanguages.enabled}
                activeLocale={categoryContentLocale}
                primaryLocale={menuLanguages.primary}
                localeStatuses={categoryLocaleStatuses}
                onChange={switchCategoryContentLocale}
              />
              <Button
                type="button"
                size="sm"
                variant="secondary"
                loading={translatingCategory}
                disabled={translatingCategory || !categoryEditingName.trim()}
                onClick={translateCategoryWithAi}
              >
                {translatingCategory ? t("menuLanguages.translating") : t("menuLanguages.translateItem")}
              </Button>
              {categoryContentLocale !== menuLanguages.primary ? (
                <TranslationReferencePanel
                  primaryLocale={menuLanguages.primary}
                  name={categoryPrimaryName}
                  showDescription={false}
                  showContents={false}
                />
              ) : null}
            </>
          ) : null}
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
          {categoryImageUrl ? (
            <div className="h-24 w-24 overflow-hidden rounded-xl border border-zinc-200 bg-zinc-50">
              <img src={categoryImageUrl} alt="" className="h-full w-full object-cover" loading="lazy" />
            </div>
          ) : null}
          <div className="flex flex-wrap gap-2 pt-2">
            <Button type="button" onClick={saveCategoryEdit} disabled={!categoryPrimaryName.trim() || uploadingCategoryImage || loading}>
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
        open={deleteAllOpen}
        title={t("items.bulk.deleteAllTitle")}
        description={t("items.bulk.deleteAllDesc")}
        onClose={() => {
          if (bulkBusy) return;
          setDeleteAllOpen(false);
        }}
      >
        <div className="space-y-4">
          <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {t("items.bulk.deleteAllDesc")}
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="danger" type="button" onClick={deleteEntireCatalog} loading={bulkBusy} disabled={bulkBusy}>
              {t("items.bulk.deleteAll")}
            </Button>
            <Button variant="ghost" type="button" onClick={() => setDeleteAllOpen(false)} disabled={bulkBusy}>
              {t("common.cancel")}
            </Button>
          </div>
        </div>
      </Modal>

      <Modal
        open={deleteSelectedOpen}
        title={t("items.bulk.deleteSelectedTitle")}
        description={t("items.bulk.deleteSelectedDesc", { count: selectedItemIds.size })}
        onClose={() => {
          if (bulkBusy) return;
          setDeleteSelectedOpen(false);
        }}
      >
        <div className="space-y-4">
          <div className="rounded-2xl border border-zinc-200/70 bg-white px-4 py-3 text-sm text-zinc-700">
            {t("items.bulk.deleteSelectedDesc", { count: selectedItemIds.size })}
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="danger" type="button" onClick={deleteSelectedItems} loading={bulkBusy} disabled={bulkBusy || !selectedItemIds.size}>
              {t("common.delete")}
            </Button>
            <Button variant="ghost" type="button" onClick={() => setDeleteSelectedOpen(false)} disabled={bulkBusy}>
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

