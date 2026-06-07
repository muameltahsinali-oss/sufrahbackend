"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { TemplateCard } from "../../../components/templates/TemplateCard";
import {
  MENU_TEMPLATE_CATALOG,
  TEMPLATE_FILTER_TABS,
  filterTemplatesByTab,
} from "../../../lib/menuTemplateCatalog";
import { useTemplateSelectionStore } from "../../../store/templateSelectionStore";
import { Button } from "../../../components/ui/Button";
import { Modal } from "../../../components/ui/Modal";
import { cn } from "../../../components/ui/cn";
import { TemplateStylePreview } from "../../../components/templates/TemplateStylePreview";
import { useUserPlanStore } from "../../../store/userPlanStore";
import { isTemplateAllowed } from "../../../lib/permissions";
import UpgradeModal from "../../../components/saas/UpgradeModal";
import { useI18n } from "../../../lib/i18n/useI18n";
import { useMenuContext } from "../../../store/menuContext";

export default function TemplatesPage() {
  const router = useRouter();
  const { t } = useI18n();
  const planUser = useUserPlanStore((s) => s.user);
  const hydratePlan = useUserPlanStore((s) => s.hydrate);
  const activeMenu = useMenuContext((s) => s.activeMenu);

  useEffect(() => {
    hydratePlan();
  }, [hydratePlan]);

  const selectedTemplateId = useTemplateSelectionStore((s) => s.selectedTemplateId);
  const setSelectedTemplateId = useTemplateSelectionStore((s) => s.setSelectedTemplateId);

  const isMallRestaurant = activeMenu?.is_mall_restaurant;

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

  const [filter, setFilter] = useState(
    /** @type {"all" | "fast-food" | "cafe" | "premium" | "creative"} */ ("all"),
  );
  const [previewTemplate, setPreviewTemplate] = useState(
    /** @type {(typeof MENU_TEMPLATE_CATALOG)[number] | null} */ (null),
  );
  const [upgradeOpen, setUpgradeOpen] = useState(false);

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

  function handleSelect(template) {
    if (!isTemplateAllowed(planUser, template.id)) {
      setUpgradeOpen(true);
      return;
    }
    setSelectedTemplateId(template.id);
  }

  return (
    <div className="relative">
      <div className="mb-4 flex justify-end">
      </div>
      <div className="mx-auto max-w-6xl">
        <header className="mb-8 text-center sm:mb-10 sm:text-left">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500">
            {t("tmpl.page.kicker")}
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-zinc-900 sm:text-4xl">
            {t("tmpl.page.title")}
          </h1>
          <p className="mx-auto mt-2 max-w-2xl text-base text-zinc-600 sm:mx-0">
            {t("tmpl.page.subtitle")}
          </p>
        </header>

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

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((template) => (
            <TemplateCard
              key={template.id}
              template={template}
              selected={selectedTemplateId === template.id}
              lockPro={!isTemplateAllowed(planUser, template.id)}
              onSelect={() => handleSelect(template)}
              onPreview={() => setPreviewTemplate(template)}
            />
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-zinc-200 py-16 text-center text-sm text-zinc-600">
            {t("tmpl.empty")}
          </div>
        ) : null}
      </div>

      <div className="mt-10 flex flex-col gap-4 border-t border-zinc-200/80 pt-8 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 text-sm text-zinc-600">
          {selectedMeta ? (
            <span>
              <span className="font-medium text-zinc-900">{selectedDisplayName}</span>{" "}
              {t("tmpl.selectedHint")}
            </span>
          ) : (
            <span>{t("tmpl.selectFirst")}</span>
          )}
        </div>
        <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
          <Button type="button" variant="ghost" onClick={() => router.push("/dashboard")}>
            {t("common.back")}
          </Button>
          <Button
            type="button"
            size="lg"
            disabled={!selectedTemplateId}
            onClick={() => router.push("/dashboard/create")}
          >
            {t("common.continue")}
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
            <div className="relative overflow-hidden rounded-xl border border-zinc-200/80 bg-zinc-100">
              <TemplateStylePreview templateId={previewTemplate.id} className="min-h-[18rem] w-full" />
            </div>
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

      <UpgradeModal
        open={upgradeOpen}
        onClose={() => setUpgradeOpen(false)}
        title={t("tmpl.upgradeTitle")}
        description={t("tmpl.upgradeDesc")}
        benefits={[t("tmpl.upgradeB0"), t("tmpl.upgradeB1"), t("tmpl.upgradeB2")]}
        ctaPlan="pro"
      />
    </div>
  );
}
