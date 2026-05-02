"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useMenuStore } from "../../../store/menuStore";
import { useMenuContext } from "../../../store/menuContext";
import { normalizeMenuSettings } from "../../../lib/menuSettings";
import { formatMenuCurrency } from "../../../lib/currencyFormat";
import { useI18n } from "../../../lib/i18n/useI18n";
import { cn } from "../../ui/cn";
import ItemRow from "./ItemRow";

/**
 * Sticky live preview: iframe to public menu when possible; fallback to item list.
 * Desktop: sidebar column. Mobile: bottom collapsible bar.
 */
export default function LivePreviewPane({ className }) {
  const { t, locale } = useI18n();
  const activeMenu = useMenuContext((s) => s.activeMenu);
  const ensureLoaded = useMenuStore((s) => s.ensureLoaded);
  const categories = useMenuStore((s) => s.categories);
  const items = useMenuStore((s) => s.items);
  const loading = useMenuStore((s) => s.loading);

  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    ensureLoaded();
  }, [ensureLoaded]);

  const currency = normalizeMenuSettings(
    activeMenu?.settings && typeof activeMenu.settings === "object" ? activeMenu.settings : {},
  ).currency;

  const formatPrice = useCallback(
    (value) => formatMenuCurrency(value, currency, locale === "ar" ? "ar" : "en"),
    [currency, locale],
  );

  const liveMenuUrl = useMemo(() => {
    if (!activeMenu?.slug || typeof window === "undefined") return "";
    return `${window.location.origin}/${encodeURIComponent(String(activeMenu.slug))}`;
  }, [activeMenu?.slug]);

  const { itemsByCategoryId, uncategorized } = useMemo(() => {
    const map = new Map();
    for (const c of categories) map.set(c.id, []);
    const unc = [];
    for (const it of items) {
      if (it.categoryId && map.has(it.categoryId)) map.get(it.categoryId).push(it);
      else unc.push(it);
    }
    for (const [key, list] of map.entries()) {
      map.set(key, [...list].sort((a, b) => a.name.localeCompare(b.name)));
    }
    unc.sort((a, b) => a.name.localeCompare(b.name));
    return { itemsByCategoryId: map, uncategorized: unc };
  }, [categories, items]);

  const listPreview = (
    <div className="space-y-4 text-sm">
      {loading ? (
        <div className="rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-zinc-600">{t("preview.loading")}</div>
      ) : null}
      {categories.map((cat) => {
        const list = itemsByCategoryId.get(cat.id) ?? [];
        return (
          <section key={cat.id} className="space-y-2">
            <div className="text-xs font-semibold uppercase tracking-wide text-zinc-500">{cat.name}</div>
            <div className="space-y-1.5">
              {list.map((item) => (
                <ItemRow
                  key={item.id}
                  item={item}
                  formatPrice={formatPrice}
                  unavailableLabel={t("preview.unavailable")}
                />
              ))}
            </div>
          </section>
        );
      })}
      {uncategorized.length > 0 ? (
        <section className="space-y-2">
          <div className="text-xs font-semibold uppercase tracking-wide text-zinc-500">{t("preview.uncategorized")}</div>
          <div className="space-y-1.5">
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
  );

  const previewInner = liveMenuUrl ? (
    <iframe
      title={t("workspace.livePreview")}
      src={liveMenuUrl}
      className="h-[min(520px,55vh)] w-full rounded-xl border border-zinc-200 bg-white shadow-sm"
      sandbox="allow-same-origin allow-scripts allow-popups allow-forms"
    />
  ) : (
    listPreview
  );

  return (
    <>
      <aside
        className={cn(
          "hidden max-h-[calc(100dvh-5rem)] overflow-y-auto lg:sticky lg:top-20 lg:block lg:w-full lg:min-w-0",
          className,
        )}
      >
        <div className="rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-sm">
          <div className="text-sm font-semibold text-zinc-900">{t("workspace.livePreview")}</div>
          <p className="mt-0.5 text-xs text-zinc-500">{t("workspace.livePreview.hint")}</p>
          <div className="mt-3">{previewInner}</div>
        </div>
      </aside>

      <div className="lg:hidden">
        <button
          type="button"
          onClick={() => setMobileOpen((o) => !o)}
          className="fixed bottom-0 start-0 end-0 z-30 border-t border-zinc-200 bg-white/95 px-4 py-3 text-center text-sm font-semibold text-zinc-900 shadow-[0_-4px_20px_rgba(0,0,0,0.06)] backdrop-blur-sm"
        >
          {mobileOpen ? t("workspace.preview.hide") : t("workspace.preview.show")}
        </button>
        <div
          className={cn(
            "fixed start-0 end-0 z-20 border-t border-zinc-200 bg-white shadow-lg transition-transform duration-200 ease-out",
            mobileOpen ? "bottom-[52px] max-h-[42vh] translate-y-0 overflow-y-auto p-3" : "pointer-events-none bottom-[52px] max-h-0 translate-y-full overflow-hidden p-0 opacity-0",
          )}
        >
          <div className="text-xs font-semibold text-zinc-700">{t("workspace.livePreview")}</div>
          <div className="mt-2">{liveMenuUrl ? previewInner : listPreview}</div>
        </div>
      </div>
    </>
  );
}
