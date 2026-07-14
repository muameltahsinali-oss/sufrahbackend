"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useMenuContext } from "../../../store/menuContext";
import { menuApi } from "../../../features/menu/menu.api";
import { Button } from "../../ui/Button";
import { Card, CardContent } from "../../ui/Card";
import { Skeleton } from "../../ui/Skeleton";
import { useToastStore } from "../../ui/toastStore";
import MenuRenderer from "../../menu/MenuRenderer";
import DynamicInspector from "../../../features/editor/DynamicInspector";
import { buildPreviewSettings, buildSaveSignature } from "../../../features/editor/buildPreviewSettings";
import { mergeWithTemplateDefaults, normalizeMenuSettings } from "../../../lib/menuSettings";
import { useI18n } from "../../../lib/i18n/useI18n";
import { getMenuContentEditableFields, getTemplateEntry } from "../../../templates/registry";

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
      translations: item?.translations ?? null,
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

export default function MenuContentPanel({
  embedded = false,
  editorHref = "/dashboard/menu/editor",
}) {
  const { t } = useI18n();
  const pushToast = useToastStore((s) => s.push);
  const hydrated = useMenuContext((s) => s.hydrated);
  const activeMenu = useMenuContext((s) => s.activeMenu);
  const hydrate = useMenuContext((s) => s.hydrate);
  const setActiveMenu = useMenuContext((s) => s.setActiveMenu);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [draft, setDraft] = useState(() => normalizeMenuSettings({}));
  const [previewData, setPreviewData] = useState(null);
  const savedSignatureRef = useRef("");

  const templateId = String(activeMenu?.template || "fast-food-modern");
  const templateEntry = useMemo(() => getTemplateEntry(templateId), [templateId]);
  const contentFields = useMemo(
    () => getMenuContentEditableFields(templateEntry),
    [templateEntry],
  );
  const templateLabel = templateEntry?.meta?.nameKey
    ? t(templateEntry.meta.nameKey)
    : templateId;

  const previewSettings = useMemo(() => buildPreviewSettings(draft), [draft]);
  const isDirty = useMemo(() => {
    if (!savedSignatureRef.current) return false;
    return buildSaveSignature(templateId, draft) !== savedSignatureRef.current;
  }, [draft, templateId]);

  const patchDraft = useCallback((updater) => {
    setDraft((prev) => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      return normalizeMenuSettings(next);
    });
  }, []);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      if (!hydrated) return;
      if (!activeMenu?.id) {
        setLoading(false);
        setPreviewData(null);
        return;
      }

      setLoading(true);
      try {
        const menuId = String(activeMenu.id);
        const [menuRes, categoriesRes, itemsRes] = await Promise.all([
          menuApi.getMenu(menuId),
          menuApi.getCategories(menuId),
          menuApi.getItems(menuId),
        ]);
        if (cancelled) return;

        const menu = menuRes?.data && typeof menuRes.data === "object" ? menuRes.data : activeMenu;
        const tpl = String(menu?.template || templateId);
        const merged = normalizeMenuSettings(
          mergeWithTemplateDefaults(tpl, menu?.settings && typeof menu.settings === "object" ? menu.settings : {}),
        );
        setDraft(merged);
        savedSignatureRef.current = buildSaveSignature(tpl, merged);
        setPreviewData(buildPreviewDataFromAuthMenu(menu, categoriesRes, itemsRes));
      } catch (err) {
        if (!cancelled) {
          pushToast({
            title: t("menuContent.page.loadFailTitle"),
            message: err?.message || t("dash.home.tryAgain"),
            variant: "danger",
          });
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [activeMenu?.id, hydrated, pushToast, t, templateId, activeMenu]);

  const onSave = useCallback(async () => {
    if (!activeMenu?.id || saving || !isDirty) return;
    setSaving(true);
    try {
      const currentSettings =
        activeMenu?.settings && typeof activeMenu.settings === "object" ? activeMenu.settings : {};
      const payload = normalizeMenuSettings({
        ...currentSettings,
        ...buildPreviewSettings(draft),
      });
      const updated = await menuApi.updateMenu(activeMenu.id, { settings: payload });
      const nextMenu =
        updated?.data && typeof updated.data === "object"
          ? { ...activeMenu, ...updated.data, settings: updated.data.settings ?? payload }
          : { ...activeMenu, settings: payload };
      setActiveMenu(nextMenu);
      savedSignatureRef.current = buildSaveSignature(templateId, draft);
      pushToast({
        title: t("menuContent.page.saveSuccessTitle"),
        message: t("menuContent.page.saveSuccessMsg"),
        variant: "success",
      });
    } catch (err) {
      pushToast({
        title: t("menuContent.page.saveFailTitle"),
        message: err?.message || t("dash.home.tryAgain"),
        variant: "danger",
      });
    } finally {
      setSaving(false);
    }
  }, [activeMenu, draft, isDirty, saving, setActiveMenu, pushToast, t, templateId]);

  if (!hydrated || loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-24 w-full rounded-2xl" />
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(300px,390px)]">
          <Skeleton className="h-96 w-full rounded-2xl" />
          <Skeleton className="h-[720px] w-full max-w-[390px] rounded-2xl" />
        </div>
      </div>
    );
  }

  if (!activeMenu?.id) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
        {t("items.selectMenu")}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {!embedded ? (
        <section className="rounded-2xl border border-zinc-200/90 bg-gradient-to-b from-zinc-50 to-white p-4 shadow-sm sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <h1 className="text-xl font-semibold tracking-tight text-zinc-900">
                {t("menuContent.page.heroTitle")}
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-zinc-600">
                {t("menuContent.page.heroSubtitle")}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {isDirty ? (
                <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
                  {t("menuContent.page.unsaved")}
                </span>
              ) : null}
              <Button onClick={onSave} disabled={!isDirty || saving}>
                {saving ? t("menuContent.page.saving") : t("menuContent.page.save")}
              </Button>
            </div>
          </div>
        </section>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-sm text-zinc-600">
            {t("menuContent.page.templateLine", { name: templateLabel })}
          </div>
          <div className="flex items-center gap-2">
            {isDirty ? (
              <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
                {t("menuContent.page.unsaved")}
              </span>
            ) : null}
            <Button onClick={onSave} disabled={!isDirty || saving}>
              {saving ? t("menuContent.page.saving") : t("menuContent.page.save")}
            </Button>
          </div>
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(300px,390px)] xl:items-start">
        <Card className="border-zinc-200/90">
          <CardContent className="space-y-4 pt-5">
            <div>
              <div className="text-sm font-semibold text-zinc-900">{t("menuContent.page.fieldsTitle")}</div>
              <p className="mt-1 text-xs text-zinc-500">
                {t("menuContent.page.templateLine", { name: templateLabel })}
              </p>
            </div>

            {contentFields.length > 0 ? (
              <DynamicInspector
                fields={contentFields}
                draft={draft}
                onPatch={patchDraft}
                menuId={String(activeMenu.id)}
                emptyHint={t("menuContent.page.noFields")}
              />
            ) : (
              <div className="rounded-2xl border border-zinc-200 bg-zinc-50 px-4 py-6 text-sm text-zinc-600">
                <p>{t("menuContent.page.noFields")}</p>
                {editorHref ? (
                  <Link
                    href={editorHref}
                    className="mt-3 inline-flex text-sm font-semibold text-zinc-900 underline-offset-2 hover:underline"
                  >
                    {t("menuContent.page.openEditor")}
                  </Link>
                ) : null}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-zinc-200/90 xl:sticky xl:top-20 xl:z-10 xl:self-start">
          <CardContent className="pt-5">
            <div className="mb-3 text-sm font-semibold text-zinc-900">{t("menuContent.page.previewTitle")}</div>
            <div className="menu-content-phone-stage mx-auto w-full max-w-[390px]">
              <div className="menu-content-phone-shell">
                <div className="menu-content-phone-screen">
                  <div className="menu-content-phone-notch" aria-hidden />
                  <div className="menu-content-phone-viewport">
                    {previewData ? (
                      <MenuRenderer
                        data={previewData}
                        previewTemplate={templateId}
                        previewSettings={previewSettings}
                        draftSettingsOnly
                        hideChrome
                        previewMode
                        builder={{ preview: true }}
                      />
                    ) : (
                      <div className="flex h-full min-h-[320px] items-center justify-center text-sm text-zinc-500">
                        {t("menuContent.page.previewEmpty")}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <style jsx global>{`
        .menu-content-phone-stage {
          position: relative;
        }
        .menu-content-phone-shell {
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
        .menu-content-phone-screen {
          position: relative;
          display: flex;
          flex-direction: column;
          height: min(79vh, 812px);
          min-height: 640px;
          max-height: 812px;
          overflow: hidden;
          border-radius: 1.65rem;
          border: 1px solid rgba(15, 23, 42, 0.18);
          background: #fff;
          box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.45);
        }
        .menu-content-phone-notch {
          pointer-events: none;
          position: absolute;
          top: 0.35rem;
          left: 50%;
          z-index: 30;
          width: 7.5rem;
          height: 1.45rem;
          transform: translateX(-50%);
          border-radius: 999px;
          background: linear-gradient(180deg, rgba(15, 23, 42, 0.96), rgba(15, 23, 42, 0.88));
        }
        .menu-content-phone-viewport {
          position: relative;
          min-height: 0;
          flex: 1;
          overflow: hidden;
        }
        .menu-content-phone-viewport > div {
          height: 100%;
        }
      `}</style>
    </div>
  );
}
