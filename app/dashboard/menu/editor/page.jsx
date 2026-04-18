"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useMenuContext } from "../../../../store/menuContext";
import { normalizeMenuSettings } from "../../../../lib/menuSettings";
import { menuApi } from "../../../../features/menu/menu.api";
import {
  FONT_OPTIONS,
  LAYOUT_OPTIONS,
  PRESETS,
  RADIUS_OPTIONS,
  SECTION_CATALOG,
  SPACING_OPTIONS,
  TEMPLATE_OPTIONS,
} from "../../../../features/editor/constants";
import { buildPreviewSettings } from "../../../../features/editor/buildPreviewSettings";
import { selectIsDirty, useEditorStore } from "../../../../features/editor/editor.store";
import MenuRenderer from "../../../../components/menu/MenuRenderer";
import { Button } from "../../../../components/ui/Button";
import { Card, CardContent, CardHeader } from "../../../../components/ui/Card";
import { FloatingInput } from "../../../../components/ui/FloatingInput";
import { Skeleton } from "../../../../components/ui/Skeleton";
import { useToastStore } from "../../../../components/ui/toastStore";
import { cn } from "../../../../components/ui/cn";
import { Modal } from "../../../../components/ui/Modal";
import { closestCenter, DndContext, DragOverlay, PointerSensor, useSensor, useSensors } from "@dnd-kit/core";
import { arrayMove, SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { restrictToVerticalAxis, restrictToParentElement } from "@dnd-kit/modifiers";
import { useUserPlanStore } from "../../../../store/userPlanStore";
import { canAccessFeature, isTemplateAllowed } from "../../../../lib/permissions";
import UpgradeModal from "../../../../components/saas/UpgradeModal";
import { canRemoveSection, createSectionEntry, sectionLabel } from "../../../../features/editor/sectionUtils";
import { useI18n } from "../../../../lib/i18n/useI18n";

function ColorPicker({ value, onChange, ariaLabel, label }) {
  return (
    <div className="flex items-center gap-3">
      <input
        type="color"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-10 w-14 cursor-pointer rounded-xl border border-zinc-200 bg-white p-1 shadow-soft dark:border-white/10 dark:bg-zinc-950"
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
      items: [],
    });
  }

  for (const item of items) {
    const categoryId = String(item?.category_id ?? "");
    if (!grouped.has(categoryId)) continue;
    grouped.get(categoryId).items.push({
      id: item.id,
      name: String(item?.name ?? ""),
      price: item?.price,
      image: item?.image ?? null,
      available: Boolean(item?.available),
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
  const patchDraft = useEditorStore((s) => s.patchDraft);
  const setDraftTemplate = useEditorStore((s) => s.setDraftTemplate);
  const hydrateEditor = useEditorStore((s) => s.hydrate);
  const markSavedStore = useEditorStore((s) => s.markSaved);
  const canUndo = useEditorStore((s) => s.history.length > 0);
  const canRedo = useEditorStore((s) => s.future.length > 0);

  const [selectedSectionId, setSelectedSectionId] = useState("");
  const [device, setDevice] = useState("desktop"); // desktop | mobile
  /** Preview zoom — inspect dense layouts without resizing the browser */
  const [previewZoom, setPreviewZoom] = useState(1.1);
  const [addOpen, setAddOpen] = useState(false);
  const [addIndex, setAddIndex] = useState(0);
  const [mode, setMode] = useState("basic"); // basic | advanced
  const [confirmAdvancedOpen, setConfirmAdvancedOpen] = useState(false);
  const [upgradeAdvancedOpen, setUpgradeAdvancedOpen] = useState(false);
  const [upgradeTemplateOpen, setUpgradeTemplateOpen] = useState(false);
  const [dragActiveId, setDragActiveId] = useState(null);
  const [advancedTab, setAdvancedTab] = useState("design"); // design | sections | motion | inspector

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

  const reorderSectionsByIds = useCallback((nextIds) => {
    patchDraft((s) => {
      const current = Array.isArray(s.sections) ? [...s.sections] : [];
      const byId = new Map(current.map((sec) => [String(sec.id), sec]));
      const ordered = nextIds.map((id) => byId.get(String(id))).filter(Boolean);
      const used = new Set(ordered.map((x) => String(x.id)));
      for (const sec of current) {
        if (!used.has(String(sec.id))) ordered.push(sec);
      }
      return { ...s, sections: ordered };
    });
  }, [patchDraft]);

  const updateSectionProps = useCallback(
    (typeOrId, patch) => {
      patchDraft((s) => {
        const current = Array.isArray(s.sections) ? s.sections : [];
        const key = String(typeOrId || "");
        const matchById = current.some((sec) => String(sec.id) === key);
        const next = current.map((sec) => {
          const matches = matchById ? String(sec.id) === key : String(sec.type).toLowerCase() === key.toLowerCase();
          if (!matches) return sec;
          const props = sec.props && typeof sec.props === "object" ? sec.props : {};
          return { ...sec, props: { ...props, ...patch } };
        });
        return { ...s, sections: next };
      });
    },
    [patchDraft],
  );

  const requestAddAt = useCallback((index) => {
    setAddIndex(index);
    setAddOpen(true);
  }, []);

  async function load() {
    if (!menuId || !slug) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError("");
    try {
      // Load menu (auth) to get latest settings/template
      const res = await menuApi.getMenu(menuId);
      const m = res?.data;
      const settings = m?.settings && typeof m.settings === "object" ? m.settings : {};
      hydrateEditor({ settings, template: m?.template });

      // Editor preview should work even before publish; source categories/items from auth APIs.
      const [catsRes, itemsRes] = await Promise.all([
        menuApi.getCategories(menuId),
        menuApi.getItems(menuId),
      ]);
      setMenuData(buildPreviewDataFromAuthMenu(m, catsRes, itemsRes));

      // Optional sync with public endpoint if available.
      if (slug) {
        try {
          const pubJson = await menuApi.getPublishedMenuBySlug(slug);
          if (pubJson?.data) setMenuData(pubJson.data);
        } catch {
          // Keep authenticated preview data when public endpoint is unavailable.
        }
      }
    } catch (e) {
      setError(e?.message || t("editor.err.load"));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [menuId, slug]);

  useEffect(() => {
    if (hydrated && !menuId) router.replace("/dashboard");
  }, [hydrated, menuId, router]);

  useEffect(() => {
    // default = basic
    try {
      const saved = window.localStorage.getItem("safrah_editor_mode_v1");
      if (saved === "advanced" || saved === "basic") setMode(saved);
    } catch {
      // ignore
    }
  }, []);

  const previewSettings = useMemo(() => buildPreviewSettings(draft), [draft]);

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

  const inspector = useMemo(() => {
    const list = Array.isArray(draft.sections) ? draft.sections : [];
    const selected = list.find((s) => String(s.id) === String(selectedSectionId)) || null;
    return { selected };
  }, [draft.sections, selectedSectionId]);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }));

  function addSection(type) {
    patchDraft((s) => {
      const current = Array.isArray(s.sections) ? [...s.sections] : [];
      const t = String(type || "").trim().toLowerCase();
      if (!t) return s;
      const base = createSectionEntry(t);
      return { ...s, sections: [base, ...current] };
    });
  }

  function toggleSection(sectionId, enabled) {
    patchDraft((s) => {
      const current = Array.isArray(s.sections) ? s.sections : [];
      const next = current.map((sec) => (String(sec.id) === String(sectionId) ? { ...sec, enabled } : sec));
      return { ...s, sections: next };
    });
  }

  function moveSection(sectionId, dir) {
    patchDraft((s) => {
      const current = Array.isArray(s.sections) ? [...s.sections] : [];
      const idx = current.findIndex((x) => String(x.id) === String(sectionId));
      if (idx < 0) return s;
      const nextIdx = dir === "up" ? idx - 1 : idx + 1;
      if (nextIdx < 0 || nextIdx >= current.length) return s;
      const tmp = current[idx];
      current[idx] = current[nextIdx];
      current[nextIdx] = tmp;
      return { ...s, sections: current };
    });
  }

  function removeSection(sectionId) {
    const list = Array.isArray(draft.sections) ? draft.sections : [];
    const sec = list.find((x) => String(x.id) === String(sectionId));
    if (!sec || !canRemoveSection(sec, list)) return;
    patchDraft((s) => {
      const current = Array.isArray(s.sections) ? s.sections : [];
      const next = current.filter((x) => String(x.id) !== String(sectionId));
      return { ...s, sections: next };
    });
    setSelectedSectionId((prev) => (String(prev) === String(sectionId) ? "" : prev));
    pushToast({ title: t("editor.toast.sectionRemoved"), message: sectionLabel(sec.type), variant: "default" });
  }

  function addSectionAt(type, index) {
    patchDraft((s) => {
      const current = Array.isArray(s.sections) ? [...s.sections] : [];
      const t = String(type || "").trim().toLowerCase();
      if (!t) return s;
      const base = createSectionEntry(t);
      const at = Math.max(0, Math.min(current.length, Number(index) || 0));
      current.splice(at, 0, base);
      return { ...s, sections: current };
    });
  }

  function applyPreset(p) {
    const cfg = p.apply();
    const tpl = cfg.template || "modern";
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
    useEditorStore.getState().replaceDraftAndTemplate(finalSettings, cfg.template || "modern");
    pushToast({ title: t("editor.toast.preset"), message: t(`editor.preset.${p.id}`), variant: "success" });
  }

  const onSave = useCallback(async () => {
    if (!menuId) return;
    setSaving(true);
    setError("");
    try {
      const body = {
        template: String(template || "modern"),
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

  // Auto-select first enabled section when entering Advanced or when nothing selected
  useEffect(() => {
    if (mode !== "advanced") return;
    if (selectedSectionId) return;
    const first = enabledSections?.[0]?.id ? String(enabledSections[0].id) : "";
    if (first) setSelectedSectionId(first);
  }, [enabledSections, selectedSectionId, mode]);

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
    if (mode !== "advanced") return;
    const id = String(selectedSectionId || "").trim();
    if (!id) return;
    const root = previewWrapRef.current;
    if (!root) return;
    const el = root.querySelector?.(`[data-section-id="${CSS.escape(id)}"]`);
    if (!el) return;
    try {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    } catch {
      // ignore
    }
  }, [selectedSectionId, mode]);

  const previewBuilder = useMemo(
    () => ({
      enabled: true,
      sortable: true,
      selectedSectionId,
      onSelect: selectSection,
      onRequestAddAt: requestAddAt,
      updateSectionProps,
      updateSettings: updateSettingsPatch,
      motion: draft.motion,
      sectionHighlight: draft.sectionHighlight,
      animationSpeed: draft.animationSpeed,
    }),
    [
      selectedSectionId,
      selectSection,
      requestAddAt,
      updateSectionProps,
      updateSettingsPatch,
      draft.motion,
      draft.sectionHighlight,
      draft.animationSpeed,
    ],
  );

  function setModeSafe(next) {
    const m = next === "advanced" ? "advanced" : "basic";
    setMode(m);
    try {
      window.localStorage.setItem("safrah_editor_mode_v1", m);
    } catch {
      // ignore
    }
  }

  useEffect(() => {
    if (canAccessFeature(planUser, "advanced_editor").allowed) return;
    if (mode !== "advanced") return;
    setMode("basic");
    try {
      window.localStorage.setItem("safrah_editor_mode_v1", "basic");
    } catch {
      // ignore
    }
  }, [planUser, mode]);

  return (
    <div className="flex flex-col gap-3 lg:-mt-4">
      <div className="flex justify-end">
      </div>
      {/* Sticky toolbar — Shopify / Elementor style */}
      <div className="sticky top-0 z-50 flex flex-col gap-3 rounded-2xl border border-zinc-200/80 bg-white/95 px-4 py-3 shadow-sm backdrop-blur-md dark:border-white/10 dark:bg-zinc-950/95 sm:flex-row sm:items-center sm:justify-between lg:-mx-6 lg:rounded-none lg:border-x-0 lg:border-t-0 lg:px-6">
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-3">
          <Button type="button" variant="secondary" className="shrink-0" onClick={() => router.push("/dashboard/menu")}>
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
            <h1 className="truncate text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">{t("editor.title")}</h1>
            <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">
              {activeMenu?.name || t("common.menu")} · {mode === "basic" ? t("editor.sub.quick") : t("editor.sub.full")}
            </p>
          </div>
          <div className="inline-flex overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-white/10 dark:bg-zinc-950">
            <button
              type="button"
              onClick={() => setModeSafe("basic")}
              className={cn(
                "h-9 px-3 text-xs font-semibold transition sm:text-sm",
                mode === "basic" ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-950" : "text-zinc-700 hover:bg-zinc-50 dark:text-zinc-200 dark:hover:bg-white/10",
              )}
            >
              {t("editor.mode.basic")}
            </button>
            <button
              type="button"
              onClick={() => {
                if (mode === "advanced") return;
                if (!canAccessFeature(planUser, "advanced_editor").allowed) {
                  setUpgradeAdvancedOpen(true);
                  return;
                }
                setConfirmAdvancedOpen(true);
              }}
              className={cn(
                "h-9 px-3 text-xs font-semibold transition sm:text-sm",
                mode === "advanced" ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-950" : "text-zinc-700 hover:bg-zinc-50 dark:text-zinc-200 dark:hover:bg-white/10",
              )}
              title={!canAccessFeature(planUser, "advanced_editor").allowed ? t("editor.premiumTooltip") : undefined}
            >
              {t("editor.mode.advanced")}
              {!canAccessFeature(planUser, "advanced_editor").allowed ? (
                <svg
                  viewBox="0 0 24 24"
                  width={12}
                  height={12}
                  className="ml-1 inline-block h-3 w-3 max-h-3 max-w-3 shrink-0 opacity-60"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M7 11V8a5 5 0 0 1 10 0v3"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                  <rect x="5" y="11" width="14" height="10" rx="2" stroke="currentColor" strokeWidth="1.8" />
                </svg>
              ) : null}
            </button>
          </div>
          {isDirty ? (
            <span
              className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-900 dark:bg-amber-500/20 dark:text-amber-200"
              title={t("editor.unsavedTitle")}
            >
              <span className="inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-amber-600 dark:bg-amber-300" aria-hidden />
              {t("editor.unsaved")}
            </span>
          ) : (
            <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400">{t("editor.saved")}</span>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="mr-1 inline-flex rounded-xl border border-zinc-200 bg-zinc-50 p-0.5 dark:border-white/10 dark:bg-zinc-900/80">
            <button
              type="button"
              onClick={() => {
                setDevice("desktop");
                // Desktop preview should feel dominant and easier to inspect.
                setPreviewZoom(1.25);
              }}
              className={cn(
                "rounded-lg px-3 py-1.5 text-xs font-semibold transition",
                device === "desktop"
                  ? "bg-white text-zinc-900 shadow-sm dark:bg-zinc-800 dark:text-zinc-100"
                  : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400",
              )}
            >
              {t("editor.device.desktop")}
            </button>
            <button
              type="button"
              onClick={() => {
                setDevice("mobile");
                if (previewZoom > 1) setPreviewZoom(1);
              }}
              className={cn(
                "rounded-lg px-3 py-1.5 text-xs font-semibold transition",
                device === "mobile"
                  ? "bg-white text-zinc-900 shadow-sm dark:bg-zinc-800 dark:text-zinc-100"
                  : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400",
              )}
            >
              {t("editor.device.mobile")}
            </button>
          </div>
          <div
            className="mr-1 inline-flex items-center gap-0.5 rounded-xl border border-zinc-200 bg-zinc-50 p-0.5 dark:border-white/10 dark:bg-zinc-900/80"
            title={t("editor.zoomTitle")}
          >
            <span className="hidden px-1 text-[10px] font-semibold uppercase tracking-wide text-zinc-500 sm:inline">{t("editor.zoom")}</span>
            {[
              { z: 0.85, label: "85%" },
              { z: 1, label: "100%" },
              { z: 1.15, label: "115%" },
            ].map(({ z, label }) => (
              <button
                key={z}
                type="button"
                onClick={() => setPreviewZoom(z)}
                className={cn(
                  "rounded-lg px-2 py-1.5 text-[11px] font-semibold transition sm:text-xs",
                  previewZoom === z
                    ? "bg-white text-zinc-900 shadow-sm dark:bg-zinc-800 dark:text-zinc-100"
                    : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400",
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
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300">
          {error}
        </div>
      ) : null}

      <div className="grid items-start gap-3 lg:grid-cols-[320px_minmax(0,1fr)]">
        {/* Controls — independent scroll so preview stays visible (Elementor-style) */}
        <div
          className={cn(
            "space-y-4",
            "lg:max-h-[calc(100dvh-7rem)] lg:overflow-y-auto lg:overflow-x-hidden lg:overscroll-y-contain lg:pr-1 lg:[scrollbar-gutter:stable]",
          )}
        >
          <div
            key={mode}
            className="space-y-4 transition-opacity duration-200 ease-out motion-reduce:transition-none"
          >
          {mode === "basic" ? (
            <>
              <Card>
                <CardHeader>
                  <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{t("editor.presets.title")}</div>
                  <div className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{t("editor.presets.sub")}</div>
                </CardHeader>
                <CardContent className="grid gap-2 sm:grid-cols-3">
                  {PRESETS.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => applyPreset(p)}
                      className="rounded-xl border border-zinc-200/70 bg-white px-3 py-2 text-sm font-semibold text-zinc-900 shadow-soft transition hover:-translate-y-[1px] hover:shadow-card dark:border-white/10 dark:bg-zinc-950 dark:text-zinc-100"
                    >
                      {t(`editor.preset.${p.id}`)}
                    </button>
                  ))}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{t("editor.theme.title")}</div>
                  <div className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{t("editor.theme.sub")}</div>
                </CardHeader>
                <CardContent className="grid grid-cols-2 gap-2 sm:grid-cols-4">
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
                          "relative rounded-xl border px-3 py-2.5 text-sm font-semibold transition",
                          active
                            ? "border-zinc-900 bg-zinc-900 text-white dark:border-white dark:bg-white dark:text-zinc-950"
                            : "border-zinc-200/70 bg-white text-zinc-900 shadow-soft hover:-translate-y-[1px] hover:shadow-card dark:border-white/10 dark:bg-zinc-950 dark:text-zinc-100 dark:hover:bg-white/10",
                          !allowed ? "opacity-80" : "",
                        )}
                      >
                        {!allowed ? (
                          <span className="absolute right-1.5 top-1 text-[9px] font-bold uppercase text-zinc-500">{t("common.pro")}</span>
                        ) : null}
                        {t(`editor.templateOpt.${o.id}`)}
                      </button>
                    );
                  })}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{t("editor.simple.title")}</div>
                  <div className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{t("editor.simple.sub")}</div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <div className="mb-2 text-xs font-semibold text-zinc-500 dark:text-zinc-400">{t("editor.primary")}</div>
                    <ColorPicker
                      value={draft.primaryColor}
                      onChange={(v) => patchDraft((s) => ({ ...s, primaryColor: v }))}
                      ariaLabel={t("editor.colorAria")}
                      label={t("editor.primaryFloating")}
                    />
                  </div>

                  <div className="grid gap-2 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() => patchDraft((s) => ({ ...s, colorScheme: "light" }))}
                      className={cn(
                        "h-10 rounded-xl border px-3 text-sm font-semibold transition",
                        draft.colorScheme === "light"
                          ? "border-zinc-900 bg-zinc-900 text-white dark:border-white dark:bg-white dark:text-zinc-950"
                          : "border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-white/10 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-white/10",
                      )}
                    >
                      {t("editor.light")}
                    </button>
                    <button
                      type="button"
                      onClick={() => patchDraft((s) => ({ ...s, colorScheme: "dark" }))}
                      className={cn(
                        "h-10 rounded-xl border px-3 text-sm font-semibold transition",
                        draft.colorScheme === "dark"
                          ? "border-zinc-900 bg-zinc-900 text-white dark:border-white dark:bg-white dark:text-zinc-950"
                          : "border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-white/10 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-white/10",
                      )}
                    >
                      {t("editor.dark")}
                    </button>
                  </div>

                  <label className="flex items-center gap-3 text-sm text-zinc-700 dark:text-zinc-200">
                    <input
                      type="checkbox"
                      checked={Boolean(draft.showImages)}
                      onChange={(e) => patchDraft((s) => ({ ...s, showImages: e.target.checked }))}
                    />
                    {t("editor.showImages")}
                  </label>

                  <div>
                    <div className="mb-2 text-xs font-semibold text-zinc-500 dark:text-zinc-400">{t("editor.layout")}</div>
                    <div className="grid grid-cols-2 gap-2">
                      {LAYOUT_OPTIONS.map((o) => {
                        const active = draft.layout === o.id;
                        return (
                          <button
                            key={o.id}
                            type="button"
                            onClick={() => patchDraft((s) => ({ ...s, layout: o.id }))}
                            className={cn(
                              "h-10 rounded-xl border px-3 text-sm font-semibold transition",
                              active
                                ? "border-zinc-900 bg-zinc-900 text-white dark:border-white dark:bg-white dark:text-zinc-950"
                                : "border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-white/10 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-white/10",
                            )}
                          >
                            {t(`editor.layout.${o.id}`)}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </>
          ) : (
            <>
              <div className="mb-3 flex flex-wrap gap-1 rounded-xl bg-zinc-100/90 p-1 dark:bg-white/5">
                {(
                  [
                    { id: "design", key: "editor.tab.design" },
                    { id: "sections", key: "editor.tab.sections" },
                    { id: "motion", key: "editor.tab.motion" },
                    { id: "inspector", key: "editor.tab.inspector" },
                  ]
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setAdvancedTab(tab.id)}
                    className={cn(
                      "min-w-[4.5rem] flex-1 rounded-lg px-2 py-2 text-center text-xs font-semibold transition sm:min-w-0 sm:px-3 sm:text-sm",
                      advancedTab === tab.id
                        ? "bg-white text-zinc-900 shadow-sm dark:bg-zinc-900 dark:text-zinc-50"
                        : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100",
                    )}
                  >
                    {t(tab.key)}
                  </button>
                ))}
              </div>

              {advancedTab === "motion" ? (
              <Card>
                <CardHeader>
                  <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{t("editor.motion.title")}</div>
                  <div className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{t("editor.motion.sub")}</div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <div className="mb-2 text-xs font-semibold text-zinc-500 dark:text-zinc-400">{t("editor.motion.label")}</div>
                      <select
                        value={draft.motion}
                        onChange={(e) => patchDraft((s) => ({ ...s, motion: e.target.value }))}
                        className="h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm shadow-sm outline-none dark:border-white/10 dark:bg-zinc-950"
                      >
                        <option value="on">{t("editor.motion.on")}</option>
                        <option value="off">{t("editor.motion.off")}</option>
                      </select>
                    </div>
                    <div>
                      <div className="mb-2 text-xs font-semibold text-zinc-500 dark:text-zinc-400">{t("editor.speed")}</div>
                      <select
                        value={draft.animationSpeed}
                        onChange={(e) => patchDraft((s) => ({ ...s, animationSpeed: e.target.value }))}
                        className="h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm shadow-sm outline-none dark:border-white/10 dark:bg-zinc-950"
                      >
                        <option value="fast">{t("editor.speed.fast")}</option>
                        <option value="normal">{t("editor.speed.normal")}</option>
                        <option value="slow">{t("editor.speed.slow")}</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <div className="mb-2 text-xs font-semibold text-zinc-500 dark:text-zinc-400">{t("editor.tplTransition")}</div>
                      <select
                        value={draft.templateTransition}
                        onChange={(e) => patchDraft((s) => ({ ...s, templateTransition: e.target.value }))}
                        className="h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm shadow-sm outline-none dark:border-white/10 dark:bg-zinc-950"
                      >
                        <option value="fade">{t("editor.fade")}</option>
                        <option value="none">{t("editor.none")}</option>
                      </select>
                    </div>
                    <label className="flex items-center gap-3 text-sm text-zinc-700 dark:text-zinc-200">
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
              ) : null}

              {advancedTab === "inspector" ? (
              <Card>
                <CardHeader>
                  <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{t("editor.inspector.title")}</div>
                  <div className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{t("editor.inspector.sub")}</div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {!inspector.selected ? (
                    <div className="rounded-2xl border border-zinc-200/70 bg-white p-4 text-sm text-zinc-600 dark:border-white/10 dark:bg-zinc-950 dark:text-zinc-300">
                      {t("editor.inspector.pick")}
                    </div>
                  ) : String(inspector.selected.type).toLowerCase() === "banner" ? (
                    <div className="rounded-2xl border border-zinc-200/70 bg-white p-4 dark:border-white/10 dark:bg-zinc-950">
                      <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{t("editor.banner")}</div>
                      <div className="mt-3 space-y-3">
                        <FloatingInput
                          id="inspector-banner-title"
                          label={t("editor.label.title")}
                          value={String(inspector.selected.props?.title || "")}
                          onChange={(e) => updateSectionProps(inspector.selected.id, { title: e.target.value })}
                        />
                        <FloatingInput
                          id="inspector-banner-subtitle"
                          label={t("editor.label.subtitle")}
                          value={String(inspector.selected.props?.subtitle || "")}
                          onChange={(e) => updateSectionProps(inspector.selected.id, { subtitle: e.target.value })}
                        />
                        <div className="grid gap-3 sm:grid-cols-2">
                          <FloatingInput
                            id="inspector-banner-ctaLabel"
                            label={t("editor.label.cta")}
                            value={String(inspector.selected.props?.ctaLabel || "")}
                            onChange={(e) => updateSectionProps(inspector.selected.id, { ctaLabel: e.target.value })}
                          />
                          <FloatingInput
                            id="inspector-banner-ctaHref"
                            label={t("editor.label.ctaLink")}
                            value={String(inspector.selected.props?.ctaHref || "")}
                            onChange={(e) => updateSectionProps(inspector.selected.id, { ctaHref: e.target.value })}
                          />
                        </div>
                      </div>
                    </div>
                  ) : String(inspector.selected.type).toLowerCase() === "featureditems" ? (
                    <div className="rounded-2xl border border-zinc-200/70 bg-white p-4 dark:border-white/10 dark:bg-zinc-950">
                      <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{t("editor.featuredTitle")}</div>
                      <div className="mt-3 space-y-3">
                        <FloatingInput
                          id="inspector-featured-title"
                          label={t("editor.label.title")}
                          value={String(inspector.selected.props?.title || "")}
                          onChange={(e) => updateSectionProps(inspector.selected.id, { title: e.target.value })}
                        />
                        <FloatingInput
                          id="inspector-featured-max"
                          label={t("editor.label.maxItems")}
                          value={String(inspector.selected.props?.maxItems ?? 6)}
                          onChange={(e) => updateSectionProps(inspector.selected.id, { maxItems: e.target.value })}
                        />

                        <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">{t("editor.pickItems")}</div>
                        <div className="max-h-56 space-y-2 overflow-auto rounded-xl border border-zinc-200/70 bg-white p-3 dark:border-white/10 dark:bg-zinc-950">
                          {(() => {
                            const allItems = [];
                            for (const c of menuData?.categories ?? []) {
                              for (const it of c.items ?? [])
                                allItems.push({ id: String(it.id), name: String(it.name), category: String(c.name || "") });
                            }
                            if (!allItems.length) return (
                              <div className="text-sm text-zinc-600 dark:text-zinc-400">{t("editor.noMenuItems")}</div>
                            );
                            const selected = Array.isArray(inspector.selected.props?.itemIds) ? inspector.selected.props.itemIds.map(String) : [];
                            return allItems.map((it) => (
                              <label key={it.id} className="flex items-center gap-3 text-sm text-zinc-800 dark:text-zinc-200">
                                <input
                                  type="checkbox"
                                  checked={selected.includes(it.id)}
                                  onChange={(e) => {
                                    const next = e.target.checked ? Array.from(new Set([...selected, it.id])) : selected.filter((x) => x !== it.id);
                                    updateSectionProps(inspector.selected.id, { itemIds: next });
                                  }}
                                />
                                <span className="min-w-0 flex-1 truncate">
                                  {it.name} <span className="text-xs text-zinc-500 dark:text-zinc-400">· {it.category}</span>
                                </span>
                              </label>
                            ));
                          })()}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="rounded-2xl border border-zinc-200/70 bg-white p-4 text-sm text-zinc-600 dark:border-white/10 dark:bg-zinc-950 dark:text-zinc-300">
                      {t("editor.noProps")}
                    </div>
                  )}
                </CardContent>
              </Card>
              ) : null}

              {advancedTab === "design" ? (
              <>
              <Card>
                <CardHeader>
                  <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{t("editor.presets.title")}</div>
                  <div className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{t("editor.presets.subAdv")}</div>
                </CardHeader>
                <CardContent className="grid gap-2 sm:grid-cols-3">
                  {PRESETS.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => applyPreset(p)}
                      className="rounded-xl border border-zinc-200/70 bg-white px-3 py-2 text-sm font-semibold text-zinc-900 shadow-soft transition hover:-translate-y-[1px] hover:shadow-card dark:border-white/10 dark:bg-zinc-950 dark:text-zinc-100"
                    >
                      {t(`editor.preset.${p.id}`)}
                    </button>
                  ))}
                </CardContent>
              </Card>
          <Card>
            <CardHeader>
              <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{t("editor.template.title")}</div>
              <div className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{t("editor.template.sub")}</div>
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
                          ? "border-zinc-900 bg-zinc-900 text-white dark:border-white dark:bg-white dark:text-zinc-950"
                          : "border-zinc-200 bg-white text-zinc-900 hover:bg-zinc-50 dark:border-white/10 dark:bg-zinc-950 dark:text-zinc-100 dark:hover:bg-white/10",
                        !allowed ? "opacity-80" : "",
                      )}
                    >
                      {!allowed ? (
                        <span className="absolute right-1.5 top-1 text-[9px] font-bold uppercase text-zinc-500">{t("common.pro")}</span>
                      ) : null}
                      {t(`editor.templateOpt.${o.id}`)}
                    </button>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{t("editor.brand.title")}</div>
              <div className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{t("editor.brand.sub")}</div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="mb-2 text-xs font-semibold text-zinc-500 dark:text-zinc-400">{t("editor.primary")}</div>
                <ColorPicker
                  value={draft.primaryColor}
                  onChange={(v) => patchDraft((s) => ({ ...s, primaryColor: v }))}
                  ariaLabel={t("editor.colorAria")}
                  label={t("editor.primaryFloating")}
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <div className="mb-2 text-xs font-semibold text-zinc-500 dark:text-zinc-400">{t("editor.font")}</div>
                  <select
                    value={draft.fontFamily}
                    onChange={(e) => patchDraft((s) => ({ ...s, fontFamily: e.target.value }))}
                    className="h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm shadow-sm outline-none dark:border-white/10 dark:bg-zinc-950"
                  >
                    {FONT_OPTIONS.map((o) => (
                      <option key={o.id} value={o.id}>
                        {t(`editor.font.${o.id}`)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <div className="mb-2 text-xs font-semibold text-zinc-500 dark:text-zinc-400">{t("editor.radius")}</div>
                  <select
                    value={draft.radius}
                    onChange={(e) => patchDraft((s) => ({ ...s, radius: e.target.value }))}
                    className="h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm shadow-sm outline-none dark:border-white/10 dark:bg-zinc-950"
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

          <Card>
            <CardHeader>
              <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{t("editor.layoutCard.title")}</div>
              <div className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{t("editor.layoutCard.sub")}</div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <div className="mb-2 text-xs font-semibold text-zinc-500 dark:text-zinc-400">{t("editor.layoutStyle")}</div>
                  <select
                    value={draft.layout}
                    onChange={(e) => patchDraft((s) => ({ ...s, layout: e.target.value }))}
                    className="h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm shadow-sm outline-none dark:border-white/10 dark:bg-zinc-950"
                  >
                    {LAYOUT_OPTIONS.map((o) => (
                      <option key={o.id} value={o.id}>
                        {t(`editor.layout.${o.id}`)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <div className="mb-2 text-xs font-semibold text-zinc-500 dark:text-zinc-400">{t("editor.spacing")}</div>
                  <select
                    value={draft.spacing}
                    onChange={(e) => patchDraft((s) => ({ ...s, spacing: e.target.value }))}
                    className="h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm shadow-sm outline-none dark:border-white/10 dark:bg-zinc-950"
                  >
                    {SPACING_OPTIONS.map((o) => (
                      <option key={o.id} value={o.id}>
                        {t(`editor.spacing.${o.id}`)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <label className="flex items-center gap-3 text-sm text-zinc-700 dark:text-zinc-200">
                <input
                  type="checkbox"
                  checked={Boolean(draft.showImages)}
                  onChange={(e) => patchDraft((s) => ({ ...s, showImages: e.target.checked }))}
                />
                {t("editor.showItemImages")}
              </label>
            </CardContent>
          </Card>
              </>
              ) : null}

              {advancedTab === "sections" ? (
          <Card>
            <CardHeader>
              <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{t("editor.sections.title")}</div>
              <div className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                {t("editor.sections.sub")}
              </div>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex flex-wrap gap-2 pb-2">
                <Button type="button" variant="secondary" onClick={() => addSection("banner")}>
                  {t("editor.addBanner")}
                </Button>
                <Button type="button" variant="secondary" onClick={() => addSection("featuredItems")}>
                  {t("editor.addFeatured")}
                </Button>
              </div>

              {(Array.isArray(draft.sections) ? draft.sections : []).map((row, idx) => {
                const cat = SECTION_CATALOG.find((c) => c.type === row.type);
                const label = cat?.label || sectionLabel(row.type);
                const enabled = row.enabled !== false;
                const removable = canRemoveSection(row, draft.sections || []);
                const rowSelected = String(selectedSectionId) === String(row.id);
                return (
                  <div
                    key={`${String(row.id)}-${idx}`}
                    className={cn(
                      "flex cursor-pointer items-center justify-between gap-2 rounded-xl border px-3 py-2 transition-colors",
                      rowSelected
                        ? "border-zinc-900/60 bg-zinc-50 dark:border-white/25 dark:bg-white/5"
                        : "border-zinc-200/70 bg-white hover:border-zinc-300 dark:border-white/10 dark:bg-zinc-950 dark:hover:border-white/20",
                    )}
                    onClick={() => selectSection(row.id)}
                  >
                    <label
                      className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 text-sm font-semibold text-zinc-900 dark:text-zinc-100"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <input
                        type="checkbox"
                        checked={enabled}
                        onChange={(e) => toggleSection(row.id, e.target.checked)}
                      />
                      <span className="min-w-0 truncate">
                        {label}
                        <span className="ml-1 font-mono text-[11px] font-normal text-zinc-500 dark:text-zinc-400">
                          · {String(row.id).length > 14 ? `…${String(row.id).slice(-10)}` : String(row.id)}
                        </span>
                      </span>
                    </label>
                    <div className="flex shrink-0 items-center gap-1" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={() => moveSection(row.id, "up")}
                        className="h-9 w-9 rounded-xl border border-zinc-200 text-sm transition hover:bg-zinc-50 dark:border-white/10 dark:hover:bg-white/10"
                        aria-label={t("editor.moveUp", { label })}
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        onClick={() => moveSection(row.id, "down")}
                        className="h-9 w-9 rounded-xl border border-zinc-200 text-sm transition hover:bg-zinc-50 dark:border-white/10 dark:hover:bg-white/10"
                        aria-label={t("editor.moveDown", { label })}
                      >
                        ↓
                      </button>
                      <button
                        type="button"
                        disabled={!removable}
                        title={removable ? t("editor.removeTitle") : t("editor.removeLocked")}
                        onClick={() => removeSection(row.id)}
                        className="h-9 w-9 rounded-xl border border-red-200 text-sm text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-red-900/40 dark:text-red-300 dark:hover:bg-red-950/40"
                        aria-label={t("editor.removeAria", { label })}
                      >
                        ×
                      </button>
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>
              ) : null}
            </>
          )}
          </div>
        </div>

        {/* Live preview — own scroll region; does not follow settings panel scroll */}
        <div
          className={cn(
            "flex min-h-[520px] flex-col overflow-hidden rounded-2xl border border-zinc-200/70 bg-white shadow-soft dark:border-white/10 dark:bg-zinc-950 lg:min-h-0",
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
              <div className="mb-3 shrink-0 text-xs font-semibold text-zinc-500 dark:text-zinc-400">{t("editor.preview.live")}</div>

              <div
                className={cn(
                  "min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain transition-all duration-300 ease-out",
                  device === "mobile"
                    ? "mx-auto w-full max-w-[min(420px,100%)] rounded-[2.5rem] border-[12px] border-zinc-800 bg-zinc-800 p-1.5 shadow-2xl dark:border-zinc-600"
                    : "w-full rounded-2xl border border-zinc-200/70 bg-zinc-50 p-1.5 dark:border-white/10 dark:bg-white/5",
                )}
              >
                <div
                  className={cn(
                    "w-full overflow-hidden rounded-2xl bg-white shadow-soft transition-[opacity,transform] duration-300 ease-out dark:bg-zinc-950",
                    device === "mobile" ? "min-h-[720px] rounded-[1.6rem]" : "editor-desktop-preview min-h-[620px]",
                  )}
                  ref={previewWrapRef}
                  style={{
                    // Non-standard but well-supported in Chromium/WebKit; shrinks layout for dense menus
                    zoom: previewZoom,
                  }}
                >
                  {mode === "advanced" ? (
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
                        <MenuRenderer
                          data={menuData}
                          previewTemplate={template}
                          previewSettings={previewSettings}
                          draftSettingsOnly
                          builder={previewBuilder}
                        />
                      </SortableContext>

                      <DragOverlay>
                        {dragActiveId ? (
                          <div className="safrah-dnd-overlay-pill flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-3 py-2 text-xs font-semibold text-zinc-800 shadow-card dark:border-white/10 dark:bg-zinc-950 dark:text-zinc-100">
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
                  ) : (
                    <MenuRenderer
                      data={menuData}
                      previewTemplate={template}
                      previewSettings={previewSettings}
                      draftSettingsOnly
                    />
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="p-6 text-sm text-zinc-600 dark:text-zinc-400">
              {t("editor.preview.unavailable")}
            </div>
          )}
        </div>
      </div>

      {/* Add section modal */}
      <Modal
        open={mode === "advanced" && addOpen}
        title={t("editor.addSection.title")}
        description={t("editor.addSection.desc")}
        onClose={() => setAddOpen(false)}
      >
        <div className="grid gap-2 sm:grid-cols-2">
          <button
            type="button"
            className="rounded-xl border border-zinc-200 bg-white px-4 py-3 text-left text-sm font-semibold text-zinc-900 transition hover:bg-zinc-50 dark:border-white/10 dark:bg-zinc-950 dark:text-zinc-100 dark:hover:bg-white/10"
            onClick={() => {
              addSectionAt("banner", addIndex);
              setAddOpen(false);
            }}
          >
            {t("editor.banner")}
            <div className="mt-1 text-xs font-medium text-zinc-500 dark:text-zinc-400">{t("editor.addSection.bannerSub")}</div>
          </button>
          <button
            type="button"
            className="rounded-xl border border-zinc-200 bg-white px-4 py-3 text-left text-sm font-semibold text-zinc-900 transition hover:bg-zinc-50 dark:border-white/10 dark:bg-zinc-950 dark:text-zinc-100 dark:hover:bg-white/10"
            onClick={() => {
              addSectionAt("featuredItems", addIndex);
              setAddOpen(false);
            }}
          >
            {t("editor.featuredTitle")}
            <div className="mt-1 text-xs font-medium text-zinc-500 dark:text-zinc-400">{t("editor.addSection.featuredSub")}</div>
          </button>
          <div className="rounded-xl border border-dashed border-zinc-300 bg-white px-4 py-3 text-left text-sm font-semibold text-zinc-700 dark:border-white/15 dark:bg-zinc-950 dark:text-zinc-200">
            {t("editor.addSection.soon")}
            <div className="mt-1 text-xs font-medium text-zinc-500 dark:text-zinc-400">{t("editor.addSection.soonSub")}</div>
          </div>
        </div>
      </Modal>

      {/* Confirm Advanced */}
      <Modal
        open={confirmAdvancedOpen}
        title={t("editor.confirmAdv.title")}
        description={t("editor.confirmAdv.desc")}
        onClose={() => setConfirmAdvancedOpen(false)}
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
          <Button type="button" variant="secondary" onClick={() => setConfirmAdvancedOpen(false)}>
            {t("common.cancel")}
          </Button>
          <Button
            type="button"
            onClick={() => {
              setConfirmAdvancedOpen(false);
              setModeSafe("advanced");
            }}
          >
            {t("editor.switchAdvanced")}
          </Button>
        </div>
      </Modal>

      <UpgradeModal
        open={upgradeAdvancedOpen}
        onClose={() => setUpgradeAdvancedOpen(false)}
        title={t("editor.upgradeAdv.title")}
        description={t("editor.upgradeAdv.desc")}
        benefits={[t("editor.upgradeAdv.b0"), t("editor.upgradeAdv.b1"), t("editor.upgradeAdv.b2")]}
        ctaPlan="premium"
      />
      <UpgradeModal
        open={upgradeTemplateOpen}
        onClose={() => setUpgradeTemplateOpen(false)}
        title={t("editor.upgradeTpl.title")}
        description={t("editor.upgradeTpl.desc")}
        benefits={[t("editor.upgradeTpl.b0"), t("editor.upgradeTpl.b1"), t("editor.upgradeTpl.b2")]}
        ctaPlan="pro"
      />

      <style jsx global>{`
        .editor-desktop-preview .mx-auto {
          margin-left: 0 !important;
          margin-right: 0 !important;
        }
        .editor-desktop-preview [class*="max-w-"] {
          max-width: 100% !important;
        }
        .editor-desktop-preview {
          aspect-ratio: 16 / 10;
          max-height: min(78vh, 860px);
        }
        .editor-desktop-preview > * {
          min-height: 100%;
        }
      `}</style>
    </div>
  );
}

