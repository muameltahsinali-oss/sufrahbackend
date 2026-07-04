"use client";

import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useMenuContext } from "../../../../store/menuContext";
import { normalizeMenuSettings } from "../../../../lib/menuSettings";
import { menuApi } from "../../../../features/menu/menu.api";
import {
  BOTTOM_NAV_STYLE_OPTIONS,
  CATEGORY_MODE_OPTIONS,
  FONT_OPTIONS,
  LAYOUT_MODE_OPTIONS,
  PRESETS,
  RADIUS_OPTIONS,
  SPACING_OPTIONS,
  TEMPLATE_OPTIONS,
} from "../../../../features/editor/constants";
import { buildPreviewSettings } from "../../../../features/editor/buildPreviewSettings";
import { selectIsDirty, useEditorStore } from "../../../../features/editor/editor.store";
import EditorMenuPreview from "../../../../components/dashboard/menu-edit/EditorMenuPreview";
import { Button } from "../../../../components/ui/Button";
import { Card, CardContent, CardHeader } from "../../../../components/ui/Card";
import { FloatingInput } from "../../../../components/ui/FloatingInput";
import { Skeleton } from "../../../../components/ui/Skeleton";
import { useToastStore } from "../../../../components/ui/toastStore";
import { cn } from "../../../../components/ui/cn";
import { closestCenter, DndContext, DragOverlay, PointerSensor, useSensor, useSensors } from "@dnd-kit/core";
import { arrayMove, SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { restrictToVerticalAxis, restrictToParentElement } from "@dnd-kit/modifiers";
import { useUserPlanStore } from "../../../../store/userPlanStore";
import { canAccessFeature, isTemplateAllowed } from "../../../../lib/permissions";
import UpgradeModal from "../../../../components/saas/UpgradeModal";
import { canRemoveSection, sectionLabel } from "../../../../features/editor/sectionUtils";
import { getTemplateEntry, resolveTemplateId } from "../../../../templates/registry";
import SectionsPanel from "../../../../features/editor/SectionsPanel";
import DynamicInspector from "../../../../features/editor/DynamicInspector";
import AddSectionDrawer from "../../../../features/editor/AddSectionDrawer";
import { useI18n } from "../../../../lib/i18n/useI18n";
import TenantLockedFeatureCard from "../../../../components/tenant-dashboard/TenantLockedFeatureCard";
import {
  LOADER_BANK,
  getLoaderEntry,
  resolvePageLoader,
} from "../../../../templates/_shared/loaders/bank";

const LOADER_VARIANTS_BY_ID = {
  "fade-brand": ["default", "minimal", "bold"],
  "bakery-dust": ["default", "minimal", "bold"],
  "pizza-assemble": ["default", "minimal", "bold"],
  "neon-scan": ["default", "minimal", "bold"],
  "grill-embers": ["default", "minimal", "bold"],
  "pizza-steam": ["default", "minimal", "bold"],
  "kids-confetti": ["default", "minimal", "bold"],
  "fine-line": ["default", "minimal", "bold"],
  "dish-reveal": ["default", "minimal", "bold"],
  "cutlery-tools": ["default", "minimal", "bold"],
  pan: ["default", "minimal", "bold"],
  coffee: ["default", "minimal", "bold"],
  cloche: ["default"],
};
const LOADER_TAG_ORDER = ["minimal", "premium", "clay", "playful", "warm", "dark", "neon", "creative", "pastel", "sweet", "rustic", "gold", "clean", "editorial", "reveal"];
const LOADER_PRESETS = [
  {
    id: "premiumWelcome",
    patch: {
      id: "pizza-assemble",
      variant: "default",
      speed: "smooth",
      durationMs: 1300,
      intensity: 0.75,
      trigger: "always",
      frequencyCapSec: 180,
      showLogo: true,
      text: "",
      sound: false,
      soundStyle: "soft",
      colorMode: "auto",
    },
  },
  {
    id: "minimalSilent",
    patch: {
      id: "fine-line",
      variant: "minimal",
      speed: "snappy",
      durationMs: 760,
      intensity: 0.4,
      trigger: "always",
      frequencyCapSec: 120,
      showLogo: false,
      text: "",
      sound: false,
      soundStyle: "soft",
      colorMode: "auto",
    },
  },
  {
    id: "playfulPop",
    patch: {
      id: "kids-confetti",
      variant: "bold",
      speed: "snappy",
      durationMs: 900,
      intensity: 0.8,
      trigger: "always",
      frequencyCapSec: 30,
      showLogo: true,
      text: "Welcome!",
      sound: true,
      soundStyle: "chime",
      colorMode: "auto",
    },
  },
  {
    id: "cinematicDark",
    patch: {
      id: "neon-scan",
      variant: "default",
      speed: "smooth",
      durationMs: 1180,
      intensity: 0.7,
      trigger: "always",
      frequencyCapSec: 90,
      showLogo: false,
      text: "",
      sound: false,
      soundStyle: "soft",
      colorMode: "auto",
    },
  },
];

function coerceMenuSettings(settings) {
  if (typeof settings === "string") {
    try {
      const parsed = JSON.parse(settings);
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch {
      return {};
    }
  }
  return settings && typeof settings === "object" ? settings : {};
}

function escapeSectionId(id) {
  const raw = String(id || "");
  if (typeof CSS !== "undefined" && typeof CSS.escape === "function") {
    return CSS.escape(raw);
  }
  return raw.replace(/[^a-zA-Z0-9_-]/g, "\\$&");
}

/** Prefer editor.* keys; fall back to tmpl.catalog.* from the registry. */
function templateDisplayLabel(t, id, keyPrefix) {
  const directKey = `${keyPrefix}.${id}`;
  const direct = t(directKey);
  if (direct !== directKey) return direct;
  const catalogKey = getTemplateEntry(id)?.meta?.nameKey;
  if (catalogKey) {
    const catalog = t(catalogKey);
    if (catalog !== catalogKey) return catalog;
  }
  return id;
}

function ColorPicker({ value, onChange, ariaLabel, label }) {
  return (
    <div className="flex items-center gap-3">
      <input
        type="color"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-10 w-14 cursor-pointer rounded-xl border border-zinc-200 bg-white p-1 shadow-soft"
        aria-label={ariaLabel}
      />
      <FloatingInput id="primaryColor" label={label} value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

function buildPreviewDataFromAuthMenu(menu, categoriesRes, itemsRes) {
  const baseMenu = menu && typeof menu === "object" ? menu : {};
  const categories = Array.isArray(categoriesRes?.data) ? categoriesRes.data : [];
  const items = Array.isArray(itemsRes?.data) ? itemsRes.data : [];

  const grouped = new Map();
  for (const cat of categories) {
    const id = String(cat?.id ?? "");
    if (!id) continue;
    grouped.set(id, {
      id: cat.id,
      name: String(cat?.name ?? ""),
      translations: cat?.translations ?? null,
      image: cat?.image ?? null,
      items: [],
    });
  }

  for (const item of items) {
    const categoryId = String(item?.category_id ?? "");
    if (!grouped.has(categoryId)) continue;
    grouped.get(categoryId).items.push({
      id: item.id,
      name: String(item?.name ?? ""),
      description: String(item?.description ?? ""),
      contents: String(item?.contents ?? ""),
      price: item?.price,
      image: item?.image ?? null,
      available: Boolean(item?.available),
      option_groups: Array.isArray(item?.option_groups) ? item.option_groups : [],
    });
  }

  return {
    menu: {
      id: baseMenu.id,
      name: String(baseMenu?.name ?? ""),
      slug: String(baseMenu?.slug ?? ""),
      phone: baseMenu?.phone ?? null,
      whatsapp: baseMenu?.whatsapp ?? null,
      template: baseMenu?.template ?? null,
      mode: baseMenu?.mode ?? null,
      settings: baseMenu?.settings ?? {},
      created_at: baseMenu?.created_at ?? null,
    },
    categories: Array.from(grouped.values()),
  };
}

export default function MenuEditorPage() {
  const router = useRouter();
  const { t } = useI18n();
  const pushToast = useToastStore((s) => s.push);
  const previewWrapRef = useRef(null);

  const hydrated = useMenuContext((s) => s.hydrated);
  const activeMenu = useMenuContext((s) => s.activeMenu);
  const hydrate = useMenuContext((s) => s.hydrate);
  const refreshActiveMenu = useMenuContext((s) => s.refreshActiveMenu);
  const planUser = useUserPlanStore((s) => s.user);
  const hydratePlan = useUserPlanStore((s) => s.hydrate);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    hydratePlan();
  }, [hydratePlan]);

  const menuId = activeMenu?.id ? String(activeMenu.id) : "";
  const slug = String(activeMenu?.slug || "").trim();
  const liveMenuUrl = useMemo(() => {
    if (typeof window === "undefined" || !slug) return "";
    return `${window.location.origin}/${encodeURIComponent(slug)}`;
  }, [slug]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [menuData, setMenuData] = useState(null);

  const draft = useEditorStore((s) => s.draftSettings);
  const template = useEditorStore((s) => s.draftTemplate);
  const templateEntry = getTemplateEntry(template);
  const capabilities = templateEntry?.capabilities || { layoutEditing: true, sections: true, colors: true, branding: true, typography: true, pages: true };
  const patchDraft = useEditorStore((s) => s.patchDraft);
  const setDraftTemplate = useEditorStore((s) => s.setDraftTemplate);
  const hydrateEditor = useEditorStore((s) => s.hydrate);
  const markSavedStore = useEditorStore((s) => s.markSaved);
  const canUndo = useEditorStore((s) => s.history.length > 0);
  const canRedo = useEditorStore((s) => s.future.length > 0);

  const addSectionStore = useEditorStore((s) => s.addSection);
  const addSectionAtStore = useEditorStore((s) => s.addSectionAt);
  const removeSectionStore = useEditorStore((s) => s.removeSection);
  const duplicateSectionStore = useEditorStore((s) => s.duplicateSection);
  const moveSectionStore = useEditorStore((s) => s.moveSection);
  const reorderSectionsStore = useEditorStore((s) => s.reorderSections);
  const toggleSectionStore = useEditorStore((s) => s.toggleSection);
  const updateSectionPropsStore = useEditorStore((s) => s.updateSectionProps);
  const renameSectionStore = useEditorStore((s) => s.renameSection);

  const [selectedSectionId, setSelectedSectionId] = useState("");
  /** Phone preview zoom (single-device workflow). */
  const [previewZoom, setPreviewZoom] = useState(1);
  const [addOpen, setAddOpen] = useState(false);
  const [addIndex, setAddIndex] = useState(0);
  const [upgradeAdvancedOpen, setUpgradeAdvancedOpen] = useState(false);
  const [upgradeTemplateOpen, setUpgradeTemplateOpen] = useState(false);
  const [dragActiveId, setDragActiveId] = useState(null);
  const [advancedTab, setAdvancedTab] = useState("design"); // design | sections | motion
  const [loaderTagFilter, setLoaderTagFilter] = useState("all");
  const loadReqRef = useRef(0);
  const hasAdvancedAccess = canAccessFeature(planUser, "advanced_editor").allowed;

  const undo = useCallback(() => {
    const ok = useEditorStore.getState().undo();
    if (ok) pushToast({ title: t("editor.toast.undo"), message: t("editor.toast.undoMsg"), variant: "default" });
  }, [pushToast, t]);

  const redo = useCallback(() => {
    const ok = useEditorStore.getState().redo();
    if (ok) pushToast({ title: t("editor.toast.redo"), message: t("editor.toast.redoMsg"), variant: "default" });
  }, [pushToast, t]);

  const selectSection = useCallback((id) => {
    setSelectedSectionId(String(id || ""));
  }, []);

  const updateSettingsPatch = useCallback(
    (patch) => {
      patchDraft((s) => ({ ...s, ...patch }));
    },
    [patchDraft],
  );

  const reorderSectionsByIds = useCallback(
    (nextIds) => {
      reorderSectionsStore(nextIds);
    },
    [reorderSectionsStore],
  );

  const updateSectionProps = useCallback(
    (sectionId, patch) => {
      updateSectionPropsStore(sectionId, patch);
    },
    [updateSectionPropsStore],
  );

  const requestAddAt = useCallback((index) => {
    setAddIndex(index);
    setAddOpen(true);
  }, []);

  async function load() {
    if (!menuId) {
      setLoading(false);
      return;
    }
    const reqId = Date.now();
    loadReqRef.current = reqId;
    setLoading(true);
    setError("");
    try {
      // Load menu (auth) to get latest settings/template
      const res = await menuApi.getMenu(menuId);
      const m = res?.data;
      const settings = normalizeMenuSettings(coerceMenuSettings(m?.settings));
      hydrateEditor({ settings, template: m?.template });

      // Editor preview should work even before publish; source categories/items from auth APIs.
      const [catsResSettled, itemsResSettled] = await Promise.allSettled([
        menuApi.getCategories(menuId),
        menuApi.getItems(menuId),
      ]);
      const catsRes = catsResSettled.status === "fulfilled" ? catsResSettled.value : { data: [] };
      const itemsRes = itemsResSettled.status === "fulfilled" ? itemsResSettled.value : { data: [] };
      if (loadReqRef.current !== reqId) return;
      const authPreview = buildPreviewDataFromAuthMenu(m, catsRes, itemsRes);
      setMenuData(authPreview);

      // Keep authenticated preview as source of truth, but fallback to published payload
      // when auth category/item endpoints are empty or unavailable.
      if (slug) {
        try {
          const pubJson = await menuApi.getPublishedMenuBySlug(slug);
          if (loadReqRef.current !== reqId) return;
          const authHasItems = Array.isArray(authPreview?.categories)
            && authPreview.categories.some((c) => Array.isArray(c?.items) && c.items.length > 0);
          const pubHasItems = Array.isArray(pubJson?.data?.categories)
            && pubJson.data.categories.some((c) => Array.isArray(c?.items) && c.items.length > 0);
          if (!authHasItems && pubHasItems) {
            setMenuData(pubJson.data);
          }
        } catch {
          // Keep authenticated preview data when public endpoint is unavailable.
        }
      }
    } catch (e) {
      if (loadReqRef.current !== reqId) return;
      setError(e?.message || t("editor.err.load"));
    } finally {
      if (loadReqRef.current === reqId) setLoading(false);
    }
  }

  useEffect(() => {
    if (!hydrated) return;
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated, menuId, slug]);

  useEffect(() => {
    if (!hydrated || !menuId) return;
    refreshActiveMenu();
  }, [hydrated, menuId, refreshActiveMenu]);

  useEffect(() => {
    if (hydrated && !menuId) router.replace("/dashboard");
  }, [hydrated, menuId, router]);

  useEffect(() => {
    if (!hasAdvancedAccess) setUpgradeAdvancedOpen(true);
  }, [hasAdvancedAccess]);

  const deferredDraft = useDeferredValue(draft);
  const previewSettings = useMemo(() => buildPreviewSettings(deferredDraft), [deferredDraft]);
  const patchPageLoader = useCallback(
    (patch) =>
      patchDraft((s) => {
        const ex = s.extras && typeof s.extras === "object" ? { ...s.extras } : {};
        const prev = ex.pageLoader && typeof ex.pageLoader === "object" ? ex.pageLoader : {};
        return {
          ...s,
          extras: {
            ...ex,
            pageLoader: {
              ...prev,
              ...patch,
            },
          },
        };
      }),
    [patchDraft],
  );
  const resolvedPageLoader = useMemo(
    () => resolvePageLoader(draft?.extras || {}, template || "fast-food-modern"),
    [draft?.extras, template],
  );
  const variantOptions = useMemo(() => {
    return (
      LOADER_VARIANTS_BY_ID[resolvedPageLoader.id] ||
      LOADER_VARIANTS_BY_ID["fade-brand"] ||
      ["default"]
    );
  }, [resolvedPageLoader.id]);
  const loaderTagOptions = useMemo(() => {
    const tags = new Set();
    for (const entry of LOADER_BANK) {
      for (const tag of entry.tags || []) tags.add(String(tag));
    }
    const sorted = Array.from(tags).sort((a, b) => {
      const ai = LOADER_TAG_ORDER.indexOf(a);
      const bi = LOADER_TAG_ORDER.indexOf(b);
      if (ai === -1 && bi === -1) return a.localeCompare(b);
      if (ai === -1) return 1;
      if (bi === -1) return -1;
      return ai - bi;
    });
    return ["all", ...sorted];
  }, []);
  const visibleLoaderEntries = useMemo(() => {
    if (loaderTagFilter === "all") return LOADER_BANK;
    return LOADER_BANK.filter((entry) => (entry.tags || []).includes(loaderTagFilter));
  }, [loaderTagFilter]);
  const randomizeLoader = useCallback(() => {
    const pool = visibleLoaderEntries.length ? visibleLoaderEntries : LOADER_BANK;
    const next = pool[Math.floor(Math.random() * pool.length)];
    if (!next) return;
    const variants = LOADER_VARIANTS_BY_ID[next.id] || ["default"];
    const nextVariant = variants[Math.floor(Math.random() * variants.length)] || "default";
    const nextSpeed = ["snappy", "smooth", "slow"][Math.floor(Math.random() * 3)] || "smooth";
    const nextDuration = 600 + Math.round(Math.random() * 22) * 50;
    const nextIntensity = Math.round((0.4 + Math.random() * 0.5) * 20) / 20;
    patchPageLoader({
      id: next.id,
      variant: nextVariant,
      speed: nextSpeed,
      durationMs: nextDuration,
      intensity: nextIntensity,
    });
  }, [patchPageLoader, visibleLoaderEntries]);
  const applyLoaderPreset = useCallback(
    (presetId) => {
      const preset = LOADER_PRESETS.find((x) => x.id === presetId);
      if (!preset) return;
      patchPageLoader(preset.patch);
    },
    [patchPageLoader],
  );
  const allMenuItems = useMemo(() => {
    const all = [];
    for (const c of menuData?.categories ?? []) {
      for (const it of c.items ?? []) {
        all.push({ id: String(it.id), name: String(it.name), category: String(c.name || "") });
      }
    }
    return all;
  }, [menuData]);

  const enabledSections = useMemo(() => {
    const list = Array.isArray(draft.sections) ? draft.sections : [];
    return list.filter((s) => s && s.enabled !== false);
  }, [draft.sections]);

  const dragOverlayLabel = useMemo(() => {
    if (!dragActiveId) return "";
    const sec = enabledSections.find((s) => String(s.id) === dragActiveId);
    if (!sec?.type) return t("editor.drag.section");
    const typ = String(sec.type).toLowerCase();
    if (typ === "featureditems") return t("editor.drag.featured");
    const key = `editor.sectionType.${typ}`;
    const tr = t(key);
    return tr === key ? sectionLabel(sec.type) : tr;
  }, [dragActiveId, enabledSections, t]);

  const isDirty = useEditorStore(selectIsDirty);

  useEffect(() => {
    if (!isDirty) return undefined;
    const onBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [isDirty]);

  const confirmNavigateAway = useCallback(() => {
    if (!isDirty) return true;
    return typeof window !== "undefined" ? window.confirm(t("editor.leaveConfirm")) : true;
  }, [isDirty, t]);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }));

  function removeSection(sectionId) {
    const list = Array.isArray(draft.sections) ? draft.sections : [];
    const sec = list.find((x) => String(x.id) === String(sectionId));
    if (!sec) return;
    const ok = removeSectionStore(sectionId);
    if (!ok) return;
    setSelectedSectionId((prev) => (String(prev) === String(sectionId) ? "" : prev));
    pushToast({ title: t("editor.toast.sectionRemoved"), message: sectionLabel(sec.type), variant: "default" });
  }

  function duplicateSection(sectionId) {
    const newId = duplicateSectionStore(sectionId);
    if (newId) setSelectedSectionId(String(newId));
  }

  function addSectionAt(type, index) {
    addSectionAtStore(type, index);
  }

  function canRemoveById(sectionId) {
    const list = Array.isArray(draft.sections) ? draft.sections : [];
    const sec = list.find((x) => String(x.id) === String(sectionId));
    if (!sec) return false;
    return canRemoveSection(sec, list);
  }

  function applyPreset(p) {
    const cfg = p.apply();
    const tpl = cfg.template || "fast-food-modern";
    if (!isTemplateAllowed(planUser, tpl)) {
      setUpgradeTemplateOpen(true);
      return;
    }
    const base = useEditorStore.getState().draftSettings;
    const next = normalizeMenuSettings({ ...base, ...cfg.settings, showImages: cfg.settings?.showImages });
    const current = Array.isArray(next.sections) ? [...next.sections] : [];
    const byType = new Map(current.map((sec) => [String(sec.type).toLowerCase(), sec]));
    const order = (cfg.sections || []).map((t) => String(t).toLowerCase());
    const rebuilt = [];
    for (const t of order) {
      const found = byType.get(t);
      if (found) rebuilt.push({ ...found, enabled: true });
    }
    const used = new Set(rebuilt.map((x) => String(x.type).toLowerCase()));
    for (const sec of current) {
      if (!used.has(String(sec.type).toLowerCase())) rebuilt.push(sec);
    }
    if (cfg.banner) {
      for (const sec of rebuilt) {
        if (String(sec.type).toLowerCase() === "banner") {
          sec.props = { ...(sec.props || {}), ...cfg.banner };
        }
      }
    }
    if (cfg.featured) {
      for (const sec of rebuilt) {
        if (String(sec.type).toLowerCase() === "featureditems") {
          sec.props = { ...(sec.props || {}), ...cfg.featured };
        }
      }
    }
    const finalSettings = { ...next, sections: rebuilt };
    useEditorStore.getState().replaceDraftAndTemplate(finalSettings, cfg.template || "fast-food-modern");
    pushToast({
      title: t("editor.toast.preset"),
      message: templateDisplayLabel(t, p.id, "editor.preset"),
      variant: "success",
    });
  }

  const onSave = useCallback(async () => {
    if (!menuId) return;
    setSaving(true);
    setError("");
    try {
      const body = {
        template: resolveTemplateId(template || "fast-food-modern"),
        settings: previewSettings,
      };
      await menuApi.updateMenu(menuId, body);
      markSavedStore();
      pushToast({ title: t("dash.home.saved"), message: t("editor.toast.saved"), variant: "success" });
    } catch (e) {
      setError(e?.message || t("editor.err.save"));
      pushToast({ title: t("editor.toast.saveFail"), message: e?.message || t("dash.home.tryAgain"), variant: "danger" });
    } finally {
      setSaving(false);
    }
  }, [menuId, previewSettings, template, markSavedStore, pushToast, t]);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && String(e.key).toLowerCase() === "s") {
        e.preventDefault();
        if (!saving && !loading && menuId && hydrated) onSave();
      }
      if ((e.ctrlKey || e.metaKey) && String(e.key).toLowerCase() === "z" && e.shiftKey) {
        e.preventDefault();
        redo();
      } else if ((e.ctrlKey || e.metaKey) && String(e.key).toLowerCase() === "z" && !e.shiftKey) {
        e.preventDefault();
        undo();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onSave, undo, redo, saving, loading, menuId, hydrated]);

  // Auto-select first enabled section when nothing selected
  useEffect(() => {
    if (selectedSectionId) return;
    const first = enabledSections?.[0]?.id ? String(enabledSections[0].id) : "";
    if (first) setSelectedSectionId(first);
  }, [enabledSections, selectedSectionId]);

  // Selection must point at a row that still exists and is enabled (preview only renders enabled)
  useEffect(() => {
    const list = Array.isArray(draft.sections) ? draft.sections : [];
    if (!selectedSectionId) return;
    const sel = list.find((s) => String(s.id) === String(selectedSectionId));
    if (!sel) {
      setSelectedSectionId(String(enabledSections[0]?.id || ""));
      return;
    }
    if (sel.enabled === false) {
      setSelectedSectionId(String(enabledSections[0]?.id || ""));
    }
  }, [draft.sections, selectedSectionId, enabledSections]);

  // Smoothly scroll preview to selected section
  useEffect(() => {
    const id = String(selectedSectionId || "").trim();
    if (!id) return;
    const root = previewWrapRef.current;
    if (!root) return;
    const el = root.querySelector?.(`[data-section-id="${escapeSectionId(id)}"]`);
    if (!el) return;
    try {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    } catch {
      // ignore
    }
  }, [selectedSectionId]);

  const previewBuilder = useMemo(
    () => ({
      enabled: true,
      sortable: true,
      selectedSectionId,
      onSelect: selectSection,
      onRequestAddAt: requestAddAt,
      updateSectionProps,
      updateSettings: updateSettingsPatch,
      duplicateSection: (sectionId) => duplicateSection(sectionId),
      removeSection: (sectionId) => removeSection(sectionId),
      canRemove: (sectionId) => canRemoveById(sectionId),
      motion: draft.motion,
      sectionHighlight: draft.sectionHighlight,
      animationSpeed: draft.animationSpeed,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      selectedSectionId,
      selectSection,
      requestAddAt,
      updateSectionProps,
      updateSettingsPatch,
      draft.motion,
      draft.sectionHighlight,
      draft.animationSpeed,
      draft.sections,
    ],
  );

  const isMallRestaurant = activeMenu?.is_mall_restaurant;

  if (isMallRestaurant) {
    return (
      <TenantLockedFeatureCard
        title={t("tenant.locked.appearanceTitle")}
        description={t("tenant.locked.appearanceDesc")}
        backHref="/tenant-dashboard"
        backLabel={t("tenant.locked.back")}
      />
    );
  }

  return (
    <div className="flex flex-col gap-3 lg:-mt-4 [color-scheme:light]">
      <div className="flex justify-end">
      </div>
      {/* Sticky toolbar — Shopify / Elementor style */}
      <div className="sticky top-0 z-50 flex flex-col gap-3 rounded-2xl border border-zinc-200/80 bg-white/95 px-4 py-3 shadow-sm backdrop-blur-md sm:flex-row sm:items-center sm:justify-between lg:-mx-6 lg:rounded-none lg:border-x-0 lg:border-t-0 lg:px-6">
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-3">
          <Button
            type="button"
            variant="secondary"
            className="shrink-0"
            onClick={() => {
              if (!confirmNavigateAway()) return;
              router.push("/dashboard/menu");
            }}
          >
            {t("editor.back")}
          </Button>
          <Button
            type="button"
            variant="secondary"
            className="shrink-0"
            onClick={() => {
              if (!liveMenuUrl) return;
              window.open(liveMenuUrl, "_blank", "noopener,noreferrer");
            }}
            disabled={!liveMenuUrl}
          >
            {t("editor.viewMenu")}
          </Button>
          <div className="min-w-0">
            <h1 className="truncate text-base font-semibold tracking-tight text-zinc-900">{t("editor.title")}</h1>
            <p className="truncate text-xs text-zinc-500">
              {activeMenu?.name || t("common.menu")} · {t("editor.sub.full")}
            </p>
          </div>
          {!hasAdvancedAccess ? (
            <Button type="button" variant="secondary" onClick={() => setUpgradeAdvancedOpen(true)}>
              {t("editor.upgradeAdv.title")}
            </Button>
          ) : null}
          {isDirty ? (
            <span
              className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-900"
              title={t("editor.unsavedTitle")}
            >
              <span className="inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-amber-600" aria-hidden />
              {t("editor.unsaved")}
            </span>
          ) : (
            <span className="text-xs font-medium text-emerald-700">{t("editor.saved")}</span>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="mr-1 inline-flex items-center rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-semibold text-zinc-700">
            {t("editor.device.mobile")}
          </div>
          <div
            className="mr-1 inline-flex items-center gap-0.5 rounded-xl border border-zinc-200 bg-zinc-50 p-0.5"
            title={t("editor.zoomTitle")}
          >
            <span className="hidden px-1 text-[10px] font-semibold uppercase tracking-wide text-zinc-500 sm:inline">{t("editor.zoom")}</span>
            {[
              { z: 0.9, label: "90%" },
              { z: 1, label: "100%" },
              { z: 1.1, label: "110%" },
            ].map(({ z, label }) => (
              <button
                key={z}
                type="button"
                onClick={() => setPreviewZoom(z)}
                className={cn(
                  "rounded-lg px-2 py-1.5 text-[11px] font-semibold transition sm:text-xs",
                  previewZoom === z
                    ? "bg-white text-zinc-900 shadow-sm"
                    : "text-zinc-600 hover:text-zinc-900",
                )}
              >
                {label}
              </button>
            ))}
          </div>
          <Button type="button" variant="secondary" onClick={undo} disabled={!canUndo} title={t("editor.undoTitle")}>
            {t("editor.undo")}
          </Button>
          <Button type="button" variant="secondary" onClick={redo} disabled={!canRedo} title={t("editor.redoTitle")}>
            {t("editor.redo")}
          </Button>
          <Button
            type="button"
            onClick={onSave}
            disabled={!hydrated || !menuId || saving || loading || !isDirty}
            loading={saving}
            title={t("editor.saveTitle")}
          >
            {t("common.save")}
          </Button>
        </div>
      </div>

      {error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      ) : null}

      {!hasAdvancedAccess ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          <div className="font-semibold">{t("editor.upgradeAdv.title")}</div>
          <div className="mt-1">{t("editor.upgradeAdv.desc")}</div>
        </div>
      ) : null}

      <div
        className={cn(
          "grid items-start gap-3 lg:grid-cols-[320px_minmax(0,1fr)]",
          !hasAdvancedAccess && "pointer-events-none select-none opacity-60",
        )}
      >
        {/* Controls — independent scroll so preview stays visible (Elementor-style) */}
        <div
          className={cn(
            "space-y-4",
            "lg:max-h-[calc(100dvh-7rem)] lg:overflow-y-auto lg:overflow-x-hidden lg:overscroll-y-contain lg:pr-1 lg:[scrollbar-gutter:stable]",
          )}
        >
          <div className="space-y-4 transition-opacity duration-200 ease-out motion-reduce:transition-none">
            <>
              <div className="mb-3 flex flex-wrap gap-1 rounded-xl bg-zinc-100/90 p-1">
                {(
                  [
                    { id: "design", key: "editor.tab.design" },
                    { id: "sections", key: "editor.tab.sections" },
                    { id: "motion", key: "editor.tab.motion" },
                  ]
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setAdvancedTab(tab.id)}
                    className={cn(
                      "min-w-[4.5rem] flex-1 rounded-lg px-2 py-2 text-center text-xs font-semibold transition sm:min-w-0 sm:px-3 sm:text-sm",
                      advancedTab === tab.id
                        ? "bg-white text-zinc-900 shadow-sm"
                        : "text-zinc-600 hover:text-zinc-900",
                    )}
                  >
                    {t(tab.key)}
                  </button>
                ))}
              </div>

              {advancedTab === "motion" ? (
                <>
                  <Card>
                    <CardHeader>
                      <div className="text-sm font-semibold text-zinc-900">{t("editor.motion.title")}</div>
                      <div className="mt-1 text-sm text-zinc-600">{t("editor.motion.sub")}</div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                          <div className="mb-2 text-xs font-semibold text-zinc-500">{t("editor.motion.label")}</div>
                          <select
                            value={draft.motion}
                            onChange={(e) => patchDraft((s) => ({ ...s, motion: e.target.value }))}
                            className="h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm shadow-sm outline-none"
                          >
                            <option value="on">{t("editor.motion.on")}</option>
                            <option value="off">{t("editor.motion.off")}</option>
                          </select>
                        </div>
                        <div>
                          <div className="mb-2 text-xs font-semibold text-zinc-500">{t("editor.speed")}</div>
                          <select
                            value={draft.animationSpeed}
                            onChange={(e) => patchDraft((s) => ({ ...s, animationSpeed: e.target.value }))}
                            className="h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm shadow-sm outline-none"
                          >
                            <option value="fast">{t("editor.speed.fast")}</option>
                            <option value="normal">{t("editor.speed.normal")}</option>
                            <option value="slow">{t("editor.speed.slow")}</option>
                          </select>
                        </div>
                      </div>

                      <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                          <div className="mb-2 text-xs font-semibold text-zinc-500">{t("editor.tplTransition")}</div>
                          <select
                            value={draft.templateTransition}
                            onChange={(e) => patchDraft((s) => ({ ...s, templateTransition: e.target.value }))}
                            className="h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm shadow-sm outline-none"
                          >
                            <option value="fade">{t("editor.fade")}</option>
                            <option value="none">{t("editor.none")}</option>
                          </select>
                        </div>
                        <label className="flex items-center gap-3 text-sm text-zinc-700">
                          <input
                            type="checkbox"
                            checked={Boolean(draft.sectionHighlight)}
                            onChange={(e) => patchDraft((s) => ({ ...s, sectionHighlight: e.target.checked }))}
                          />
                          {t("editor.sectionHighlight")}
                        </label>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="mt-3">
                    <CardHeader>
                      <div className="text-sm font-semibold text-zinc-900">{t("editor.pageLoader.title")}</div>
                      <div className="mt-1 text-sm text-zinc-600">{t("editor.pageLoader.sub")}</div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <div className="mb-2 text-xs font-semibold text-zinc-500">{t("editor.pageLoader.presetsLabel")}</div>
                        <div className="grid gap-2 sm:grid-cols-2">
                          {LOADER_PRESETS.map((preset) => (
                            <button
                              key={preset.id}
                              type="button"
                              onClick={() => applyLoaderPreset(preset.id)}
                              className="rounded-lg border border-zinc-200 bg-white px-2.5 py-2 text-left text-xs font-semibold text-zinc-800 transition hover:bg-zinc-50"
                            >
                              {t(`editor.pageLoader.preset.${preset.id}`)}
                            </button>
                          ))}
                        </div>
                      </div>

                      <label className="flex items-center gap-3 text-sm text-zinc-700">
                        <input
                          type="checkbox"
                          checked={resolvedPageLoader.enabled}
                          onChange={(e) => patchPageLoader({ enabled: e.target.checked })}
                        />
                        {t("editor.pageLoader.enabled")}
                      </label>

                      <div>
                        <div className="mb-2 flex items-center justify-between gap-2">
                          <div className="text-xs font-semibold text-zinc-500">{t("editor.pageLoader.style")}</div>
                          <button
                            type="button"
                            onClick={randomizeLoader}
                            className="rounded-lg border border-zinc-200 bg-white px-2.5 py-1 text-xs font-semibold text-zinc-700 transition hover:bg-zinc-50"
                          >
                            {t("editor.pageLoader.surprise")}
                          </button>
                        </div>
                        <div className="mb-3 flex flex-wrap gap-2">
                          {loaderTagOptions.map((tag) => {
                            const active = loaderTagFilter === tag;
                            const key = `editor.pageLoader.tag.${tag}`;
                            const label = t(key);
                            return (
                              <button
                                key={tag}
                                type="button"
                                onClick={() => setLoaderTagFilter(tag)}
                                className={cn(
                                  "rounded-full border px-2.5 py-1 text-[11px] font-semibold transition",
                                  active
                                    ? "border-zinc-900 bg-zinc-900 text-white"
                                    : "border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50",
                                )}
                              >
                                {label === key ? tag : label}
                              </button>
                            );
                          })}
                        </div>
                        <div className="grid gap-2 sm:grid-cols-2">
                          {visibleLoaderEntries.map((entry) => {
                            const active = resolvedPageLoader.id === entry.id;
                            return (
                              <button
                                key={entry.id}
                                type="button"
                                onClick={() =>
                                  patchPageLoader({
                                    id: entry.id,
                                    variant: "default",
                                    enabled: true,
                                  })
                                }
                                className={cn(
                                  "rounded-xl border p-2 text-left transition",
                                  active
                                    ? "border-zinc-900 bg-zinc-900 text-white shadow-soft"
                                    : "border-zinc-200 bg-white text-zinc-900 hover:bg-zinc-50",
                                )}
                              >
                                <div
                                  className={cn(
                                    "relative mb-2 h-12 overflow-hidden rounded-lg border",
                                    active ? "border-white/20 bg-zinc-800/70" : "border-zinc-200 bg-zinc-100",
                                  )}
                                >
                                  {entry.id === "fade-brand" ? <div className="absolute left-1/2 top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--safrah-primary)] animate-pulse" /> : null}
                                  {entry.id === "fine-line" ? <div className="absolute left-4 right-4 top-1/2 h-px -translate-y-1/2 bg-current/60" /> : null}
                                  {entry.id === "neon-scan" ? <div className="absolute inset-x-0 top-0 h-1.5 bg-[var(--safrah-primary)]/90 shadow-[0_0_20px_var(--safrah-primary)] motion-safe:animate-[pulse_1s_ease-in-out_infinite]" /> : null}
                                  {entry.id === "pizza-assemble" ? (
                                    <>
                                      <div className="absolute inset-0 bg-zinc-900/85" />
                                      <div className="absolute left-1/2 top-1/2 h-7 w-7 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-amber-400 border-l-transparent motion-safe:animate-spin" />
                                    </>
                                  ) : null}
                                  {entry.id === "bakery-dust" ? <div className="absolute inset-x-0 top-3 h-6 bg-[radial-gradient(circle_at_20%_20%,rgba(180,83,9,0.35)_2px,transparent_3px),radial-gradient(circle_at_55%_30%,rgba(180,83,9,0.28)_2px,transparent_3px),radial-gradient(circle_at_80%_45%,rgba(180,83,9,0.22)_2px,transparent_3px)]" /> : null}
                                  {entry.id === "grill-embers" ? <div className="absolute inset-x-3 bottom-2 h-2 rounded-full bg-orange-500/70 blur-[1px]" /> : null}
                                  {entry.id === "pizza-steam" ? <div className="absolute left-1/2 top-2 h-8 w-10 -translate-x-1/2 bg-[radial-gradient(ellipse_at_50%_90%,rgba(120,120,120,0.25),transparent_70%)]" /> : null}
                                  {entry.id === "kids-confetti" ? <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_30%,#f97316_2px,transparent_3px),radial-gradient(circle_at_50%_50%,#22c55e_2px,transparent_3px),radial-gradient(circle_at_75%_25%,#3b82f6_2px,transparent_3px),radial-gradient(circle_at_35%_70%,#ec4899_2px,transparent_3px)]" /> : null}
                                  {entry.id === "dish-reveal" ? <div className="absolute left-1/2 top-2 h-8 w-12 -translate-x-1/2 rounded-t-full border-2 border-amber-400 border-b-0 shadow-[0_0_18px_rgba(251,191,36,0.35)]" /> : null}
                                  {entry.id === "cutlery-tools" ? (
                                    <>
                                      <span className="absolute left-1/2 top-1.5 h-9 w-1 -translate-x-[10px] rounded-full bg-[var(--safrah-primary)]" />
                                      <span className="absolute left-1/2 top-1.5 h-9 w-1 translate-x-[6px] rounded-full bg-[var(--safrah-primary)]" />
                                    </>
                                  ) : null}
                                  {entry.id === "pan" ? (
                                    <>
                                      <span className="absolute left-1/2 bottom-1 h-3 w-9 -translate-x-1/2 rounded-b-full bg-[var(--safrah-primary)]" />
                                      <span className="absolute left-1/2 bottom-3 h-2 w-9 -translate-x-1/2 rounded-t-full bg-zinc-300" />
                                    </>
                                  ) : null}
                                  {entry.id === "coffee" ? (
                                    <>
                                      <span className="absolute left-1/2 top-2 h-3 w-2 -translate-x-[10px] rounded-full bg-[#6a392a]" />
                                      <span className="absolute left-1/2 top-3 h-3 w-2 translate-x-[6px] rounded-full bg-[#6a392a]" />
                                      <span className="absolute left-1/2 top-5 h-3 w-2 -translate-x-1/2 rounded-full bg-[#6a392a]" />
                                    </>
                                  ) : null}
                                  {entry.id === "cloche" ? <div className="absolute left-1/2 top-2 h-8 w-12 -translate-x-1/2 rounded-t-full border-2 border-current/60 border-b-0" /> : null}
                                </div>
                                <div className="text-xs font-semibold">{t(entry.labelKey)}</div>
                              </button>
                            );
                          })}
                        </div>
                        {visibleLoaderEntries.length === 0 ? (
                          <p className="mt-2 text-xs text-zinc-500">{t("editor.pageLoader.noResults")}</p>
                        ) : null}
                        <div className="mt-1 text-xs text-zinc-500">
                          {t(getLoaderEntry(resolvedPageLoader.id).descKey)}
                        </div>
                      </div>

                      <div>
                        <div className="mb-2 text-xs font-semibold text-zinc-500">{t("editor.pageLoader.speedLabel")}</div>
                        <select
                          value={resolvedPageLoader.speed}
                          onChange={(e) =>
                            patchPageLoader({
                              speed: e.target.value,
                            })
                          }
                          className="h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm shadow-sm outline-none"
                        >
                          <option value="snappy">{t("editor.pageLoader.speed.snappy")}</option>
                          <option value="smooth">{t("editor.pageLoader.speed.smooth")}</option>
                          <option value="slow">{t("editor.pageLoader.speed.slow")}</option>
                        </select>
                      </div>

                      <div>
                        <div className="mb-2 flex items-center justify-between text-xs font-semibold text-zinc-500">
                          <span>{t("editor.pageLoader.capLabel")}</span>
                          <span>{resolvedPageLoader.frequencyCapSec}s</span>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={600}
                          step={10}
                          value={resolvedPageLoader.frequencyCapSec}
                          onChange={(e) => patchPageLoader({ frequencyCapSec: Number(e.target.value) })}
                          className="h-2 w-full cursor-pointer accent-zinc-900"
                        />
                      </div>

                      <div>
                        <div className="mb-2 text-xs font-semibold text-zinc-500">{t("editor.pageLoader.variantLabel")}</div>
                        <select
                          value={resolvedPageLoader.variant}
                          onChange={(e) => patchPageLoader({ variant: e.target.value })}
                          className="h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm shadow-sm outline-none"
                        >
                          {variantOptions.map((variantId) => (
                            <option key={variantId} value={variantId}>
                              {t(`editor.pageLoader.variant.${variantId}`)}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <div className="mb-2 flex items-center justify-between text-xs font-semibold text-zinc-500">
                          <span>{t("editor.pageLoader.durationLabel")}</span>
                          <span>{resolvedPageLoader.durationMs}ms</span>
                        </div>
                        <input
                          type="range"
                          min={450}
                          max={2600}
                          step={50}
                          value={resolvedPageLoader.durationMs}
                          onChange={(e) => patchPageLoader({ durationMs: Number(e.target.value) })}
                          className="h-2 w-full cursor-pointer accent-zinc-900"
                        />
                      </div>

                      <div>
                        <div className="mb-2 flex items-center justify-between text-xs font-semibold text-zinc-500">
                          <span>{t("editor.pageLoader.intensityLabel")}</span>
                          <span>{Math.round(resolvedPageLoader.intensity * 100)}%</span>
                        </div>
                        <input
                          type="range"
                          min={25}
                          max={100}
                          step={5}
                          value={Math.round(resolvedPageLoader.intensity * 100)}
                          onChange={(e) => patchPageLoader({ intensity: Number(e.target.value) / 100 })}
                          className="h-2 w-full cursor-pointer accent-zinc-900"
                        />
                      </div>

                      <div className="grid gap-3 sm:grid-cols-2">
                        <label className="flex items-center gap-3 text-sm text-zinc-700">
                          <input
                            type="checkbox"
                            checked={Boolean(resolvedPageLoader.showLogo)}
                            onChange={(e) => patchPageLoader({ showLogo: e.target.checked })}
                          />
                          {t("editor.pageLoader.showLogo")}
                        </label>
                        <label className="flex items-center gap-3 text-sm text-zinc-700">
                          <input
                            type="checkbox"
                            checked={Boolean(resolvedPageLoader.sound)}
                            onChange={(e) => patchPageLoader({ sound: e.target.checked })}
                          />
                          {t("editor.pageLoader.sound")}
                        </label>
                      </div>

                      <div>
                        <div className="mb-2 text-xs font-semibold text-zinc-500">{t("editor.pageLoader.textLabel")}</div>
                        <input
                          type="text"
                          value={resolvedPageLoader.text || ""}
                          maxLength={64}
                          onChange={(e) => patchPageLoader({ text: e.target.value })}
                          placeholder={t("editor.pageLoader.textPlaceholder")}
                          className="h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm shadow-sm outline-none"
                        />
                      </div>

                      <div>
                        <div className="mb-2 text-xs font-semibold text-zinc-500">{t("editor.pageLoader.soundStyleLabel")}</div>
                        <select
                          value={resolvedPageLoader.soundStyle}
                          onChange={(e) => patchPageLoader({ soundStyle: e.target.value })}
                          disabled={!resolvedPageLoader.sound}
                          className="h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm shadow-sm outline-none disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <option value="soft">{t("editor.pageLoader.soundStyle.soft")}</option>
                          <option value="chime">{t("editor.pageLoader.soundStyle.chime")}</option>
                        </select>
                      </div>

                      <div>
                        <div className="mb-2 text-xs font-semibold text-zinc-500">{t("editor.pageLoader.colorModeLabel")}</div>
                        <select
                          value={resolvedPageLoader.colorMode}
                          onChange={(e) => patchPageLoader({ colorMode: e.target.value })}
                          className="h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm shadow-sm outline-none"
                        >
                          <option value="auto">{t("editor.pageLoader.colorMode.auto")}</option>
                          <option value="custom">{t("editor.pageLoader.colorMode.custom")}</option>
                        </select>
                      </div>

                      {resolvedPageLoader.colorMode === "custom" ? (
                        <div>
                          <div className="mb-2 text-xs font-semibold text-zinc-500">{t("editor.pageLoader.customColorLabel")}</div>
                          <ColorPicker
                            value={resolvedPageLoader.customColor || draft.primaryColor || "#dc2521"}
                            onChange={(v) => patchPageLoader({ customColor: v })}
                            ariaLabel={t("editor.pageLoader.customColorLabel")}
                            label={t("editor.pageLoader.customColorLabel")}
                          />
                        </div>
                      ) : null}

                      {template === "clay-reveal" && resolvedPageLoader.id === "cloche" ? (
                        <p className="text-xs text-zinc-500">{t("editor.pageLoader.clocheHint")}</p>
                      ) : null}
                    </CardContent>
                  </Card>
                </>
              ) : null}

              {advancedTab === "design" ? (
              <>
              <Card>
                <CardHeader>
                  <div className="text-sm font-semibold text-zinc-900">{t("editor.presets.title")}</div>
                  <div className="mt-1 text-sm text-zinc-600">{t("editor.presets.subAdv")}</div>
                </CardHeader>
                <CardContent className="grid gap-2 sm:grid-cols-3">
                  {PRESETS.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => applyPreset(p)}
                      className="rounded-xl border border-zinc-200/70 bg-white px-3 py-2 text-sm font-semibold text-zinc-900 shadow-soft transition hover:-translate-y-[1px] hover:shadow-card"
                    >
                      {templateDisplayLabel(t, p.id, "editor.preset")}
                    </button>
                  ))}
                </CardContent>
              </Card>
          <Card>
            <CardHeader>
              <div className="text-sm font-semibold text-zinc-900">{t("editor.template.title")}</div>
              <div className="mt-1 text-sm text-zinc-600">{t("editor.template.sub")}</div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-3 gap-2">
                {TEMPLATE_OPTIONS.map((o) => {
                  const active = o.id === template;
                  const allowed = isTemplateAllowed(planUser, o.id);
                  return (
                    <button
                      key={o.id}
                      type="button"
                      onClick={() => {
                        if (!allowed) {
                          setUpgradeTemplateOpen(true);
                          return;
                        }
                        setDraftTemplate(o.id);
                      }}
                      className={cn(
                        "relative rounded-xl border px-3 py-2 text-sm font-semibold transition",
                        active
                          ? "border-zinc-900 bg-zinc-900 text-white"
                          : "border-zinc-200 bg-white text-zinc-900 hover:bg-zinc-50",
                        !allowed ? "opacity-80" : "",
                      )}
                    >
                      {!allowed ? (
                        <span className="absolute right-1.5 top-1 text-[9px] font-bold uppercase text-zinc-500">{t("common.growth")}</span>
                      ) : null}
                      {templateDisplayLabel(t, o.id, "editor.templateOpt")}
                    </button>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="text-sm font-semibold text-zinc-900">{t("editor.brand.title")}</div>
              <div className="mt-1 text-sm text-zinc-600">{t("editor.brand.sub")}</div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="mb-2 text-xs font-semibold text-zinc-500">{t("editor.primary")}</div>
                <ColorPicker
                  value={draft.primaryColor}
                  onChange={(v) => patchDraft((s) => ({ ...s, primaryColor: v }))}
                  ariaLabel={t("editor.colorAria")}
                  label={t("editor.primaryFloating")}
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <div className="mb-2 text-xs font-semibold text-zinc-500">{t("editor.font")}</div>
                  <select
                    value={draft.fontFamily}
                    onChange={(e) => patchDraft((s) => ({ ...s, fontFamily: e.target.value }))}
                    className="h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm shadow-sm outline-none"
                  >
                    {FONT_OPTIONS.map((o) => (
                      <option key={o.id} value={o.id}>
                        {t(`editor.font.${o.id}`)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <div className="mb-2 text-xs font-semibold text-zinc-500">{t("editor.radius")}</div>
                  <select
                    value={draft.radius}
                    onChange={(e) => patchDraft((s) => ({ ...s, radius: e.target.value }))}
                    className="h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm shadow-sm outline-none"
                  >
                    {RADIUS_OPTIONS.map((o) => (
                      <option key={o.id} value={o.id}>
                        {t(`editor.radius.${o.id}`)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </CardContent>
          </Card>

          {capabilities.layoutEditing ? (
          <Card>
            <CardHeader>
              <div className="text-sm font-semibold text-zinc-900">{t("editor.layoutCard.title")}</div>
              <div className="mt-1 text-sm text-zinc-600">{t("editor.layoutCard.sub")}</div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <div className="mb-2 text-xs font-semibold text-zinc-500">{t("editor.layoutMode.label")}</div>
                  <select
                    value={String(draft.layoutMode || "grid")}
                    onChange={(e) => {
                      const layoutMode = e.target.value;
                      patchDraft((s) => ({
                        ...s,
                        layoutMode,
                        layout: layoutMode === "list" ? "list" : "grid",
                      }));
                    }}
                    className="h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm shadow-sm outline-none"
                  >
                    {LAYOUT_MODE_OPTIONS.map((o) => (
                      <option key={o.id} value={o.id}>
                        {t(`editor.layoutModeOpt.${o.id}`)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <div className="mb-2 text-xs font-semibold text-zinc-500">{t("editor.spacing")}</div>
                  <select
                    value={draft.spacing}
                    onChange={(e) => patchDraft((s) => ({ ...s, spacing: e.target.value }))}
                    className="h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm shadow-sm outline-none"
                  >
                    {SPACING_OPTIONS.map((o) => (
                      <option key={o.id} value={o.id}>
                        {t(`editor.spacing.${o.id}`)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <label className="flex items-center gap-3 text-sm text-zinc-700">
                <input
                  type="checkbox"
                  checked={Boolean(draft.showImages)}
                  onChange={(e) => patchDraft((s) => ({ ...s, showImages: e.target.checked }))}
                />
                {t("editor.showItemImages")}
              </label>

              <div>
                <div className="mb-2 text-xs font-semibold text-zinc-500">{t("editor.categoryMode.label")}</div>
                <select
                  value={String(draft.categoryMode || "tabs")}
                  onChange={(e) => patchDraft((s) => ({ ...s, categoryMode: e.target.value }))}
                  className="h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm shadow-sm outline-none"
                >
                  {CATEGORY_MODE_OPTIONS.map((o) => (
                    <option key={o.id} value={o.id}>
                      {t(`editor.categoryModeOpt.${o.id}`)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="rounded-xl border border-zinc-200/70 bg-zinc-50 p-3">
                <div className="mb-3 text-xs font-semibold text-zinc-500">{t("editor.bottomNav.sectionTitle")}</div>
                <div className="grid gap-3 sm:grid-cols-2 sm:items-end">
                  <label className="flex items-center gap-2 pb-2 text-sm text-zinc-700 sm:pb-0">
                    <input
                      type="checkbox"
                      checked={Boolean(draft.bottomNav?.enabled)}
                      onChange={(e) =>
                        patchDraft((s) => ({
                          ...s,
                          bottomNav: {
                            ...(s.bottomNav && typeof s.bottomNav === "object" ? s.bottomNav : {}),
                            enabled: e.target.checked,
                          },
                        }))
                      }
                    />
                    {t("editor.bottomNav.enable")}
                  </label>
                  <div>
                    <div className="mb-2 text-xs font-semibold text-zinc-500">{t("editor.bottomNav.styleLabel")}</div>
                    <select
                      value={String(draft.bottomNav?.style || "floating")}
                      onChange={(e) =>
                        patchDraft((s) => ({
                          ...s,
                          bottomNav: {
                            ...(s.bottomNav && typeof s.bottomNav === "object" ? s.bottomNav : {}),
                            style: e.target.value,
                          },
                        }))
                      }
                      className="h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm shadow-sm outline-none"
                    >
                      {BOTTOM_NAV_STYLE_OPTIONS.map((o) => (
                        <option key={o.id} value={o.id}>
                          {t(`editor.bottomNavStyle.${o.id}`)}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
          ) : null}
              </>
              ) : null}

              {advancedTab === "sections" && capabilities.sections ? (
                <Card>
                  <CardContent className="pt-5">
                    <SectionsPanel
                      draft={draft}
                      onPatch={patchDraft}
                      builderApi={{
                        addSection: addSectionStore,
                        addSectionAt: addSectionAtStore,
                        removeSection,
                        duplicateSection,
                        moveSection: moveSectionStore,
                        reorderSections: reorderSectionsStore,
                        toggleSection: toggleSectionStore,
                        updateSectionProps: updateSectionPropsStore,
                        renameSection: renameSectionStore,
                      }}
                      template={template}
                      items={allMenuItems}
                      onAddRequest={() => requestAddAt(0)}
                      t={t}
                      menuId={menuId}
                    />
                  </CardContent>
                </Card>
              ) : null}

              {/* Global template settings (shown for templates with editableFields but no sections, e.g. marketplace-modern) */}
              {advancedTab === "sections" && (() => {
                const tplEntry = getTemplateEntry(template);
                const globalFields = Array.isArray(tplEntry?.editableFields)
                  ? tplEntry.editableFields.filter((f) => !f.section)
                  : [];
                if (globalFields.length === 0) return null;
                return (
                  <Card>
                    <CardContent className="pt-5">
                      <div className="text-sm font-semibold text-zinc-900 mb-4">{t("editor.inspector.tplFields") || "Template Settings"}</div>
                      <DynamicInspector
                        fields={globalFields}
                        draft={draft}
                        onPatch={patchDraft}
                        menuId={menuId}
                      />
                    </CardContent>
                  </Card>
                );
              })()}
            </>
          </div>
        </div>

        {/* Live preview — own scroll region; does not follow settings panel scroll */}
        <div
          className={cn(
            "flex min-h-[520px] flex-col overflow-hidden rounded-2xl border border-zinc-200/70 bg-white shadow-soft lg:min-h-0",
            "lg:sticky lg:top-2 lg:max-h-[calc(100dvh-5rem)] lg:self-start",
          )}
        >
          {loading ? (
            <div className="p-6">
              <Skeleton className="h-16" />
              <div className="mt-4 grid gap-3 md:grid-cols-2">
                <Skeleton className="h-24" />
                <Skeleton className="h-24" />
                <Skeleton className="h-24" />
                <Skeleton className="h-24" />
              </div>
            </div>
          ) : menuData ? (
            <div className="flex min-h-0 flex-1 flex-col overflow-hidden p-2.5">
              <div className="mb-3 shrink-0 text-xs font-semibold text-zinc-500">{t("editor.preview.live")}</div>

              <div className="editor-phone-stage min-h-0 flex-1 px-1 pb-2 pt-1">
                <div className="editor-phone-float editor-phone-float-a" aria-hidden />
                <div className="editor-phone-float editor-phone-float-b" aria-hidden />
                <div className="editor-phone-shell mx-auto w-full max-w-[min(430px,100%)]">
                  <span className="editor-phone-side-btn editor-phone-side-btn-top" aria-hidden />
                  <span className="editor-phone-side-btn editor-phone-side-btn-mid" aria-hidden />
                  <span className="editor-phone-side-btn editor-phone-side-btn-low" aria-hidden />
                  <div
                    className="editor-phone-screen menu-scroll w-full overflow-y-auto overflow-x-hidden overscroll-contain bg-white transition-[opacity,transform] duration-300 ease-out"
                    ref={previewWrapRef}
                    style={{
                      // Non-standard but well-supported in Chromium/WebKit; shrinks layout for dense menus
                      zoom: previewZoom,
                    }}
                  >
                    <div className="editor-phone-notch" aria-hidden />
                    <DndContext
                      sensors={sensors}
                      collisionDetection={closestCenter}
                      modifiers={[restrictToVerticalAxis, restrictToParentElement]}
                      onDragStart={(e) => {
                        if (e?.active?.id) setDragActiveId(String(e.active.id));
                      }}
                      onDragEnd={(e) => {
                        const { active, over } = e;
                        setDragActiveId(null);
                        if (!active?.id || !over?.id) return;
                        const ids = enabledSections.map((s) => String(s.id));
                        const oldIndex = ids.indexOf(String(active.id));
                        const newIndex = ids.indexOf(String(over.id));
                        if (oldIndex < 0 || newIndex < 0 || oldIndex === newIndex) return;
                        reorderSectionsByIds(arrayMove(ids, oldIndex, newIndex));
                      }}
                      onDragCancel={() => setDragActiveId(null)}
                    >
                      <SortableContext items={enabledSections.map((s) => String(s.id))} strategy={verticalListSortingStrategy}>
                        <EditorMenuPreview
                          data={menuData}
                          previewTemplate={template}
                          previewSettings={previewSettings}
                          draftSettingsOnly
                          previewMode
                          hideChrome
                          builder={previewBuilder}
                          fallbackLabel={t("editor.preview.renderError")}
                          onPreviewError={(error) => {
                            console.error("[menu-editor-preview]", error);
                          }}
                        />
                      </SortableContext>

                      <DragOverlay>
                        {dragActiveId ? (
                          <div className="safrah-dnd-overlay-pill flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-3 py-2 text-xs font-semibold text-zinc-800 shadow-card">
                            <span
                              className="inline-block h-2 w-2 rounded-full"
                              style={{ background: "var(--safrah-primary, #111827)" }}
                              aria-hidden="true"
                            />
                            <span className="max-w-[200px] truncate">{dragOverlayLabel || t("editor.drag.section")}</span>
                          </div>
                        ) : null}
                      </DragOverlay>
                    </DndContext>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-6 text-sm text-zinc-600">
              {t("editor.preview.unavailable")}
            </div>
          )}
        </div>
      </div>

      <AddSectionDrawer
        open={addOpen}
        onClose={() => setAddOpen(false)}
        sections={Array.isArray(draft.sections) ? draft.sections : []}
        onAdd={(type) => addSectionAt(type, addIndex)}
        t={t}
      />

      <UpgradeModal
        open={upgradeAdvancedOpen}
        onClose={() => setUpgradeAdvancedOpen(false)}
        title={t("editor.upgradeAdv.title")}
        description={t("editor.upgradeAdv.desc")}
        benefits={[t("editor.upgradeAdv.b0"), t("editor.upgradeAdv.b1"), t("editor.upgradeAdv.b2")]}
        ctaPlan="growth"
      />
      <UpgradeModal
        open={upgradeTemplateOpen}
        onClose={() => setUpgradeTemplateOpen(false)}
        title={t("editor.upgradeTpl.title")}
        description={t("editor.upgradeTpl.desc")}
        benefits={[t("editor.upgradeTpl.b0"), t("editor.upgradeTpl.b1"), t("editor.upgradeTpl.b2")]}
        ctaPlan="growth"
      />

      <style jsx global>{`
        .editor-phone-stage {
          position: relative;
          overflow: hidden;
        }
        .editor-phone-shell {
          position: relative;
          border-radius: 2.15rem;
          border: 11px solid #0f172a;
          background: linear-gradient(180deg, #111827 0%, #0b1220 100%);
          padding: 0.5rem;
          box-shadow:
            0 22px 56px -24px rgba(2, 6, 23, 0.5),
            0 8px 22px rgba(2, 6, 23, 0.24),
            inset 0 0 0 1px rgba(255, 255, 255, 0.08);
          isolation: isolate;
        }
        .editor-phone-screen {
          position: relative;
          min-height: 760px;
          max-height: min(79vh, 920px);
          border-radius: 1.65rem;
          border: 1px solid rgba(15, 23, 42, 0.18);
          box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.45);
          overscroll-behavior: contain;
          -webkit-overflow-scrolling: touch;
          scroll-behavior: smooth;
          scrollbar-gutter: stable;
          background: #fff;
        }
        .editor-phone-notch {
          pointer-events: none;
          position: absolute;
          top: 0.35rem;
          left: 50%;
          width: 7.5rem;
          height: 1.45rem;
          transform: translateX(-50%);
          border-radius: 999px;
          background: linear-gradient(180deg, rgba(15, 23, 42, 0.96), rgba(15, 23, 42, 0.88));
          box-shadow: 0 2px 8px rgba(2, 6, 23, 0.35);
          z-index: 40;
        }
        .editor-phone-side-btn {
          position: absolute;
          right: -0.82rem;
          width: 0.28rem;
          border-radius: 999px;
          background: linear-gradient(180deg, #1f2937, #0f172a);
          box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.06);
          opacity: 0.9;
        }
        .editor-phone-side-btn-top {
          top: 6.6rem;
          height: 2.8rem;
        }
        .editor-phone-side-btn-mid {
          top: 10.1rem;
          height: 2.15rem;
        }
        .editor-phone-side-btn-low {
          top: 13rem;
          height: 2.15rem;
        }
        .editor-phone-float {
          position: absolute;
          border-radius: 999px;
          background: radial-gradient(circle at 30% 30%, rgba(99, 102, 241, 0.24), rgba(99, 102, 241, 0));
          filter: blur(8px);
          opacity: 0.55;
          z-index: 1;
          pointer-events: none;
          animation: editorPhoneFloat 8s ease-in-out infinite;
        }
        .editor-phone-float-a {
          width: 84px;
          height: 84px;
          left: 8%;
          top: 10%;
        }
        .editor-phone-float-b {
          width: 102px;
          height: 102px;
          right: 8%;
          bottom: 12%;
          animation-delay: -2.5s;
        }
        @keyframes editorPhoneFloat {
          0%,
          100% {
            transform: translateY(0px) scale(1);
            opacity: 0.45;
          }
          50% {
            transform: translateY(-8px) scale(1.05);
            opacity: 0.65;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .editor-phone-float {
            animation: none;
          }
        }
      `}</style>
    </div>
  );
}

