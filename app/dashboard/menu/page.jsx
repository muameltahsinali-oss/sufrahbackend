"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import { useMenuStore } from "../../../store/menuStore";
import { useMenuContext } from "../../../store/menuContext";
import { normalizeMenuSettings } from "../../../lib/menuSettings";
import { formatMenuCurrency } from "../../../lib/currencyFormat";
import { useI18n } from "../../../lib/i18n/useI18n";
import { useDashboardUxStore } from "../../../store/dashboardUxStore";
import ContextTip from "../../../components/dashboard/ContextTip";

function ItemRow({ item, formatPrice, unavailableLabel }) {
  const initials = (item.name.trim()[0] ?? "I").toUpperCase();
  return (
    <div
      className={`flex items-center justify-between gap-4 rounded-lg border border-zinc-200 bg-white px-4 py-3 ${
        item.available ? "" : "opacity-70"
      }`}
    >
      <div className="flex min-w-0 items-center gap-3">
        <div className="h-11 w-11 shrink-0 overflow-hidden rounded-md border border-zinc-200 bg-zinc-50">
          {item.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={item.imageUrl} alt="" className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-sm font-semibold text-zinc-500">
              {initials}
            </div>
          )}
        </div>

        <div className="min-w-0">
          <div className="truncate text-sm font-semibold text-zinc-900">{item.name}</div>
          <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-zinc-600">
            {!item.available ? (
              <span className="rounded-md bg-zinc-100 px-2 py-0.5 font-medium text-zinc-700">{unavailableLabel}</span>
            ) : null}
          </div>
        </div>
      </div>

      <div className="shrink-0 text-sm font-semibold text-zinc-900">{formatPrice(item.price)}</div>
    </div>
  );
}

export default function MenuPreviewPage() {
  const router = useRouter();
  const { t, locale } = useI18n();
  const hydrated = useMenuContext((s) => s.hydrated);
  const activeMenu = useMenuContext((s) => s.activeMenu);
  const hydrate = useMenuContext((s) => s.hydrate);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    if (hydrated && !activeMenu) router.replace("/dashboard");
  }, [hydrated, activeMenu, router]);

  const currency = normalizeMenuSettings(
    activeMenu?.settings && typeof activeMenu.settings === "object" ? activeMenu.settings : {},
  ).currency;

  const formatPrice = useCallback(
    (value) => formatMenuCurrency(value, currency, locale === "ar" ? "ar" : "en"),
    [currency, locale],
  );

  const ensureLoaded = useMenuStore((s) => s.ensureLoaded);
  const categories = useMenuStore((s) => s.categories);
  const items = useMenuStore((s) => s.items);
  const loading = useMenuStore((s) => s.loading);
  const error = useMenuStore((s) => s.error);
  const lastPublishedAt = useMenuStore((s) => s.lastPublishedAt);
  const publishMenu = useMenuStore((s) => s.publishMenu);
  const [publishMsg, setPublishMsg] = useState("");
  const uxMode = useDashboardUxStore((s) => s.mode);
  const markProgress = useDashboardUxStore((s) => s.markProgress);

  const { itemsByCategoryId, uncategorized } = useMemo(() => {
    const map = new Map();
    for (const c of categories) map.set(c.id, []);
    const unc = [];

    for (const it of items) {
      if (it.categoryId && map.has(it.categoryId)) map.get(it.categoryId).push(it);
      else unc.push(it);
    }

    for (const [key, list] of map.entries()) {
      map.set(
        key,
        [...list].sort((a, b) => a.name.localeCompare(b.name)),
      );
    }
    unc.sort((a, b) => a.name.localeCompare(b.name));

    return { itemsByCategoryId: map, uncategorized: unc };
  }, [categories, items]);

  function onPublish() {
    publishMenu();
    markProgress("published");
    setPublishMsg(t("preview.publishedMsg"));
    window.setTimeout(() => setPublishMsg(""), 2500);
  }

  useEffect(() => {
    ensureLoaded();
  }, [ensureLoaded]);

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
      </div>
      {hydrated && !activeMenu ? (
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          {t("preview.selectFirst")}
        </div>
      ) : null}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="truncate text-lg font-semibold tracking-tight text-zinc-900">{t("preview.title")}</h1>
          <p className="text-sm text-zinc-600">{t("preview.subtitle")}</p>
        </div>

        <div className="flex flex-col items-start gap-2 sm:items-end">
          <button
            type="button"
            onClick={onPublish}
            data-tour="menu-publish"
            className="inline-flex min-h-11 items-center justify-center rounded-md bg-zinc-900 px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/20"
          >
            {t("preview.publish")}
          </button>
          {publishMsg ? (
            <div className="text-xs font-medium text-emerald-700">{publishMsg}</div>
          ) : lastPublishedAt ? (
            <div className="text-xs text-zinc-500">
              {t("preview.lastPublished")}{" "}
              <span className="font-medium text-zinc-700">
                {new Date(lastPublishedAt).toLocaleString(locale === "ar" ? "ar-IQ" : undefined)}
              </span>
            </div>
          ) : (
            <div className="text-xs text-zinc-500">{t("preview.notPublished")}</div>
          )}
        </div>
      </div>
      {uxMode === "basic" ? <ContextTip>{t("ux.tip.preview.publish")}</ContextTip> : null}

      {error ? (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      ) : null}

      {loading ? (
        <div className="rounded-lg border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm text-zinc-700">
          {t("preview.loading")}
        </div>
      ) : null}

      {categories.length === 0 ? (
        <div className="rounded-xl border border-zinc-200 bg-white p-6">
          <div className="text-sm font-semibold text-zinc-900">{t("preview.noCategories")}</div>
          <div className="mt-1 text-sm text-zinc-600">{t("preview.noCategories.hint")}</div>
        </div>
      ) : null}

      {items.length === 0 ? (
        <div className="rounded-xl border border-zinc-200 bg-white p-6">
          <div className="text-sm font-semibold text-zinc-900">{t("preview.noItems")}</div>
          <div className="mt-1 text-sm text-zinc-600">{t("preview.noItems.hint")}</div>
        </div>
      ) : null}

      <div className="space-y-8">
        {categories.map((cat) => {
          const list = itemsByCategoryId.get(cat.id) ?? [];
          return (
            <section key={cat.id} className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="truncate text-base font-semibold text-zinc-900">{cat.name}</div>
                  <div className="text-xs text-zinc-600">{t("preview.itemCount", { n: list.length })}</div>
                </div>
              </div>

              {list.length === 0 ? (
                <div className="rounded-lg border border-zinc-200 bg-zinc-50 px-4 py-4 text-sm text-zinc-600">
                  {t("preview.noInCategory")}
                </div>
              ) : (
                <div className="space-y-2">
                  {list.map((item) => (
                    <ItemRow
                      key={item.id}
                      item={item}
                      formatPrice={formatPrice}
                      unavailableLabel={t("preview.unavailable")}
                    />
                  ))}
                </div>
              )}
            </section>
          );
        })}

        {uncategorized.length > 0 ? (
          <section className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="truncate text-base font-semibold text-zinc-900">{t("preview.uncategorized")}</div>
                <div className="text-xs text-zinc-600">{t("preview.itemCount", { n: uncategorized.length })}</div>
              </div>
            </div>
            <div className="space-y-2">
              {uncategorized.map((item) => (
                <ItemRow
                  key={item.id}
                  item={item}
                  formatPrice={formatPrice}
                  unavailableLabel={t("preview.unavailable")}
                />
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </div>
  );
}
