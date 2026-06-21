"use client";

import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { TemplateCard } from "../../../components/templates/TemplateCard";
import {
  MENU_TEMPLATE_CATALOG,
  TEMPLATE_FILTER_TABS,
  filterTemplatesByTab,
} from "../../../lib/menuTemplateCatalog";
import { Button } from "../../../components/ui/Button";
import { Modal } from "../../../components/ui/Modal";
import { cn } from "../../../components/ui/cn";
import TemplateLivePreview from "../../../components/templates/TemplateLivePreview";
import { useUserPlanStore } from "../../../store/userPlanStore";
import { isTemplateAllowed } from "../../../lib/permissions";
import UpgradeModal from "../../../components/saas/UpgradeModal";
import { useI18n } from "../../../lib/i18n/useI18n";
import { useMenuContext } from "../../../store/menuContext";
import { menuApi } from "../../../features/menu/menu.api";
import { useToastStore } from "../../../components/ui/toastStore";
import { resolveTemplateId } from "../../../templates/registryMeta";
import { resolveAssetUrl } from "../../../lib/api/assetUrl";

function PreviewModalFallback() {
  return (
    <div className="mx-auto h-[min(72vh,680px)] max-w-[360px] animate-pulse rounded-[2.4rem] border-[10px] border-zinc-200 bg-zinc-100" />
  );
}

export default function TemplatesPage() {
  const router = useRouter();
  const { t } = useI18n();
  const pushToast = useToastStore((s) => s.push);
  const planUser = useUserPlanStore((s) => s.user);
  const hydratePlan = useUserPlanStore((s) => s.hydrate);
  const activeMenu = useMenuContext((s) => s.activeMenu);
  const setActiveMenu = useMenuContext((s) => s.setActiveMenu);

  useEffect(() => {
    hydratePlan();
  }, [hydratePlan]);

  const isMallRestaurant = activeMenu?.is_mall_restaurant;
  const activeMenuId = activeMenu?.id ? String(activeMenu.id) : "";

  const [filter, setFilter] = useState(
    /** @type {"all" | "fast-food" | "cafe" | "premium" | "creative"} */ ("all"),
  );
  const [previewTemplate, setPreviewTemplate] = useState(
    /** @type {(typeof MENU_TEMPLATE_CATALOG)[number] | null} */ (null),
  );
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [loadingMenu, setLoadingMenu] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [currentTemplateId, setCurrentTemplateId] = useState("");
  const [selectedTemplateId, setSelectedTemplateId] = useState("");

  const loadActiveMenuTemplate = useCallback(async () => {
    if (!activeMenuId) return;
    setLoadingMenu(true);
    setError("");
    try {
      const json = await menuApi.getMenu(activeMenuId);
      const menu = json?.data;
      const resolved = resolveTemplateId(menu?.template || activeMenu?.template);
      setCurrentTemplateId(resolved);
      setSelectedTemplateId((prev) => prev || resolved);
    } catch (e) {
      const fallback = resolveTemplateId(activeMenu?.template);
      setCurrentTemplateId(fallback);
      setSelectedTemplateId((prev) => prev || fallback);
      setError(e?.message || t("settings.err.load"));
    } finally {
      setLoadingMenu(false);
    }
  }, [activeMenu?.template, activeMenuId, t]);

  useEffect(() => {
    if (!activeMenuId) return;
    loadActiveMenuTemplate();
  }, [activeMenuId, loadActiveMenuTemplate]);

  const filtered = useMemo(() => filterTemplatesByTab(filter), [filter]);

  const selectedMeta = useMemo(
    () => MENU_TEMPLATE_CATALOG.find((x) => x.id === selectedTemplateId) ?? null,
    [selectedTemplateId],
  );

  const selectedDisplayName = useMemo(() => {
    if (!selectedMeta) return "";
    const tr = t(`tmpl.catalog.${selectedMeta.id}.name`);
    return tr.startsWith("tmpl.catalog.") ? selectedMeta.name : tr;
  }, [selectedMeta, t]);

  const menuName = String(activeMenu?.name || "").trim();
  const menuSettings =
    activeMenu?.settings && typeof activeMenu.settings === "object" ? activeMenu.settings : {};
  const previewMenuName = menuName || undefined;
  const previewPrimaryColor = String(menuSettings.primaryColor || "").trim() || undefined;
  const previewLogo = menuSettings.logo ? resolveAssetUrl(menuSettings.logo) : undefined;

  const hasChanges = Boolean(selectedTemplateId && selectedTemplateId !== currentTemplateId);
  const canApply =
    Boolean(activeMenuId && selectedTemplateId && isTemplateAllowed(planUser, selectedTemplateId)) &&
    (hasChanges || !currentTemplateId);

  if (isMallRestaurant) {
    return (
      <div className="mx-auto max-w-2xl text-center py-16 px-6 bg-white rounded-3xl border border-zinc-150 shadow-sm mt-8" dir="rtl">
        <div className="text-4xl mb-4">🔒</div>
        <h1 className="text-2xl font-bold text-zinc-900 mb-2">القالب مخصص بواسطة المول</h1>
        <p className="text-zinc-600 text-sm leading-relaxed mb-6">
          هذا المطعم جزء من صالة طعام المول. قالب التصميم وإعدادات المظهر يتم اختيارها وتعديلها من قبل مالك المول مباشرة وتطبق تلقائياً على جميع المطاعم.
        </p>
        <Button onClick={() => router.push("/dashboard")}>
          العودة للوحة التحكم
        </Button>
      </div>
    );
  }

  function handleSelect(template) {
    if (!isTemplateAllowed(planUser, template.id)) {
      setUpgradeOpen(true);
      return;
    }
    setSelectedTemplateId(template.id);
    setError("");
  }

  async function applyTemplate() {
    if (!activeMenuId || !selectedTemplateId) return;
    if (!isTemplateAllowed(planUser, selectedTemplateId)) {
      setUpgradeOpen(true);
      return;
    }
    if (selectedTemplateId === currentTemplateId) {
      pushToast({ title: t("tmpl.noChanges"), variant: "default" });
      return;
    }

    setSaving(true);
    setError("");
    try {
      const json = await menuApi.updateMenu(activeMenuId, { template: selectedTemplateId });
      const updated = json?.data;
      if (updated) {
        setActiveMenu(updated);
        const resolved = resolveTemplateId(updated.template);
        setCurrentTemplateId(resolved);
        setSelectedTemplateId(resolved);
      } else {
        setCurrentTemplateId(selectedTemplateId);
      }
      setConfirmOpen(false);
      pushToast({
        title: t("dash.home.saved"),
        message: t("tmpl.applySuccess", { name: menuName || t("menu.restaurant.defaultName") }),
        variant: "success",
      });
    } catch (e) {
      const msg = e?.message || t("dash.home.saveFailed");
      setError(msg);
      pushToast({ title: t("settings.toast.error"), message: msg, variant: "danger" });
    } finally {
      setSaving(false);
    }
  }

  function handleApplyClick() {
    if (!canApply) return;
    if (hasChanges) {
      setConfirmOpen(true);
      return;
    }
    applyTemplate();
  }

  return (
    <div className="relative">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8 text-center sm:mb-10 sm:text-left">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500">
            {t("tmpl.page.kicker")}
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-zinc-900 sm:text-4xl">
            {t("tmpl.page.title")}
          </h1>
          <p className="mx-auto mt-2 max-w-2xl text-base text-zinc-600 sm:mx-0">
            {menuName
              ? t("tmpl.page.subtitleActive", { name: menuName })
              : t("tmpl.page.subtitle")}
          </p>
        </header>

        {error ? (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {error}
          </div>
        ) : null}

        <div className="mb-6 -mx-1 flex gap-2 overflow-x-auto px-1 pb-1 sm:flex-wrap">
          {TEMPLATE_FILTER_TABS.map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={cn(
                  "shrink-0 rounded-xl px-4 py-2 text-sm font-medium transition",
                  active
                    ? "bg-zinc-900 text-white shadow-sm"
                    : "bg-zinc-100 text-zinc-700 hover:bg-zinc-200/80",
                )}
              >
                {t(`tmpl.filter.${tab.id}`)}
              </button>
            );
          })}
        </div>

        {loadingMenu && !currentTemplateId ? (
          <div className="rounded-2xl border border-dashed border-zinc-200 py-16 text-center text-sm text-zinc-600">
            {t("common.loading")}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((template) => (
              <TemplateCard
                key={template.id}
                template={template}
                selected={selectedTemplateId === template.id}
                isCurrent={currentTemplateId === template.id}
                lockPro={!isTemplateAllowed(planUser, template.id)}
                onSelect={() => handleSelect(template)}
                onPreview={() => setPreviewTemplate(template)}
              />
            ))}
          </div>
        )}

        {filtered.length === 0 && !loadingMenu ? (
          <div className="rounded-2xl border border-dashed border-zinc-200 py-16 text-center text-sm text-zinc-600">
            {t("tmpl.empty")}
          </div>
        ) : null}
      </div>

      <div className="mt-10 flex flex-col gap-4 border-t border-zinc-200/80 pt-8 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 space-y-1 text-sm text-zinc-600">
          {selectedMeta ? (
            <span>
              <span className="font-medium text-zinc-900">{selectedDisplayName}</span>{" "}
              {hasChanges ? t("tmpl.selectedHint") : t("tmpl.alreadyActive")}
            </span>
          ) : (
            <span>{t("tmpl.selectFirst")}</span>
          )}
          <p className="text-xs text-zinc-500">
            <Link href="/dashboard/create" className="underline-offset-2 hover:underline">
              {t("tmpl.createNewMenu")}
            </Link>
          </p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
          <Button type="button" variant="ghost" onClick={() => router.push("/dashboard")}>
            {t("common.back")}
          </Button>
          <Button
            type="button"
            size="lg"
            disabled={!canApply || saving || loadingMenu}
            onClick={handleApplyClick}
          >
            {saving
              ? t("common.saving")
              : menuName
                ? t("tmpl.applyTemplate", { name: menuName })
                : t("tmpl.applyTemplateGeneric")}
          </Button>
        </div>
      </div>

      <Modal
        open={Boolean(previewTemplate)}
        title={
          previewTemplate
            ? (() => {
                const tr = t(`tmpl.catalog.${previewTemplate.id}.name`);
                return tr.startsWith("tmpl.catalog.") ? previewTemplate.name : tr;
              })()
            : t("common.preview")
        }
        description={
          previewTemplate
            ? (() => {
                const tr = t(`tmpl.catalog.${previewTemplate.id}.desc`);
                return tr.startsWith("tmpl.catalog.") ? previewTemplate.description : tr;
              })()
            : undefined
        }
        onClose={() => setPreviewTemplate(null)}
        className="max-w-2xl"
      >
        {previewTemplate ? (
          <div className="space-y-4">
            <Suspense fallback={<PreviewModalFallback />}>
              <TemplateLivePreview
                templateId={previewTemplate.id}
                variant="modal"
                menuName={previewMenuName}
                primaryColor={previewPrimaryColor}
                logo={previewLogo}
              />
            </Suspense>
            <div className="flex flex-wrap gap-1.5">
              {previewTemplate.tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex rounded-lg bg-zinc-100 px-2 py-0.5 text-xs font-medium text-zinc-700"
                >
                  {tag}
                </span>
              ))}
            </div>
            <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
              <Button type="button" variant="ghost" onClick={() => setPreviewTemplate(null)}>
                {t("common.close")}
              </Button>
              <Button
                type="button"
                onClick={() => {
                  handleSelect(previewTemplate);
                  setPreviewTemplate(null);
                }}
              >
                {t("tmpl.useThis")}
              </Button>
            </div>
          </div>
        ) : null}
      </Modal>

      <Modal
        open={confirmOpen}
        title={t("tmpl.confirmApply.title")}
        description={t("tmpl.confirmApply.desc", { name: menuName || t("menu.restaurant.defaultName") })}
        onClose={() => !saving && setConfirmOpen(false)}
        className="max-w-md"
      >
        <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
          <Button type="button" variant="ghost" disabled={saving} onClick={() => setConfirmOpen(false)}>
            {t("common.cancel")}
          </Button>
          <Button type="button" disabled={saving} onClick={applyTemplate}>
            {saving ? t("common.saving") : t("tmpl.confirmApply.confirm")}
          </Button>
        </div>
      </Modal>

      <UpgradeModal
        open={upgradeOpen}
        onClose={() => setUpgradeOpen(false)}
        title={t("tmpl.upgradeTitle")}
        description={t("tmpl.upgradeDesc")}
        benefits={[t("tmpl.upgradeB0"), t("tmpl.upgradeB1"), t("tmpl.upgradeB2")]}
        ctaPlan="growth"
      />
    </div>
  );
}
