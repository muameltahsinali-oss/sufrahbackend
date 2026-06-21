"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Modal } from "../../../components/ui/Modal";
import { cn } from "../../../components/ui/cn";
import { useI18n } from "../../../lib/i18n/useI18n";
import { formatPrice } from "../utils/formatPrice";
import { useLocaleStore } from "../../../store/localeStore";
import { useHydrationSafeLocale } from "../../../lib/hooks/useHydrationSafeLocale";
import { initials } from "../utils/initials";

/**
 * SearchSheet - shared modal that gives templates a real search tab.
 *
 * The caller passes in the flat item list and an optional handler used
 * when the user picks a result. The sheet is intentionally minimal:
 * autofocused input, debounced filter (name + description + category),
 * grouped results, and graceful empty/no-results states.
 *
 * Props:
 * - open: boolean
 * - onClose: () => void
 * - flatItems: Array (output of useFlatItems)
 * - settings: TemplateProps.settings (used for currency formatting)
 * - runtime?: TemplateProps.runtime (optional - enables Add button)
 * - onSelect?: (item) => void  invoked after picking a result; sheet closes
 */
export default function SearchSheet({ open, onClose, flatItems, settings, runtime, onSelect }) {
  const { t } = useI18n();
  const storeLocale = useLocaleStore((s) => s.locale);
  const locale = useHydrationSafeLocale(storeLocale);
  const inputRef = useRef(null);
  const [query, setQuery] = useState("");
  const [debounced, setDebounced] = useState("");

  function handleClose() {
    setQuery("");
    setDebounced("");
    onClose?.();
  }

  useEffect(() => {
    if (!open) return undefined;
    const id = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 50);
    return () => window.clearTimeout(id);
  }, [open]);

  useEffect(() => {
    const id = window.setTimeout(() => setDebounced(query), 120);
    return () => window.clearTimeout(id);
  }, [query]);

  const grouped = useMemo(() => {
    const q = String(debounced || "").trim().toLowerCase();
    if (!q) return [];
    const buckets = new Map();
    for (const it of flatItems || []) {
      const parts = [it?.name, it?.description, it?.categoryName];
      const tr = it?.translations;
      if (tr && typeof tr === "object") {
        for (const bucket of Object.values(tr)) {
          if (bucket?.name) parts.push(bucket.name);
          if (bucket?.description) parts.push(bucket.description);
        }
      }
      const haystack = parts
        .map((p) => String(p || "").toLowerCase())
        .join(" ");
      if (!haystack.includes(q)) continue;
      const key = String(it?.categoryName || "—");
      if (!buckets.has(key)) buckets.set(key, []);
      buckets.get(key).push(it);
    }
    return Array.from(buckets.entries()).map(([name, items]) => ({ name, items }));
  }, [flatItems, debounced]);

  const totalResults = useMemo(
    () => grouped.reduce((sum, g) => sum + g.items.length, 0),
    [grouped],
  );

  if (!open) return null;

  function handlePick(item) {
    onSelect?.(item);
    handleClose();
  }

  return (
    <Modal open={open} onClose={handleClose} title={t("search.title")} description={t("search.subtitle")}>
      <div className="space-y-4">
        <div className="relative">
          <span className="pointer-events-none absolute inset-y-0 start-0 grid place-items-center ps-3 text-zinc-400">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
          </span>
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("search.placeholder")}
            className="h-12 w-full rounded-2xl border border-zinc-200 bg-white pe-4 ps-10 text-sm outline-none transition focus:border-transparent focus:ring-2 focus:ring-zinc-900/15"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="clear"
              className="absolute inset-y-0 end-2 my-auto inline-flex h-8 items-center justify-center rounded-full px-3 text-xs font-semibold text-zinc-500 transition hover:bg-zinc-100"
            >
              ×
            </button>
          ) : null}
        </div>

        {!debounced ? (
          <div className="rounded-2xl border border-dashed border-zinc-200 p-6 text-center text-sm text-zinc-500">
            {t("search.empty")}
          </div>
        ) : totalResults === 0 ? (
          <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-6 text-center text-sm text-zinc-600">
            {t("search.noResults")}
          </div>
        ) : (
          <div className="space-y-5">
            {grouped.map((group) => (
              <section key={group.name} className="space-y-2">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                  {group.name}
                </div>
                <ul className="space-y-2">
                  {group.items.map((it) => (
                    <li key={String(it.id)}>
                      <button
                        type="button"
                        onClick={() => handlePick(it)}
                        className={cn(
                          "flex w-full items-center gap-3 rounded-2xl border border-zinc-200 bg-white p-3 text-start transition",
                          "hover:-translate-y-[1px] hover:shadow-soft active:scale-[0.99]",
                          "motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100",
                        )}
                      >
                        <div className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-xl bg-zinc-100">
                          {it.image ? (
                             
                            <img src={String(it.image)} alt="" className="h-full w-full object-cover" loading="lazy" />
                          ) : (
                            <span className="text-xs font-semibold text-zinc-500">{initials(it.name)}</span>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-sm font-semibold text-zinc-900">{it.name}</div>
                          {it.description ? (
                            <div className="line-clamp-1 text-xs text-zinc-500">{it.description}</div>
                          ) : null}
                        </div>
                        <div className="shrink-0 text-sm font-bold text-zinc-900">
                          {formatPrice(it.price, settings, locale)}
                        </div>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        )}
      </div>
    </Modal>
  );
}
