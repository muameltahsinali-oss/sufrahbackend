"use client";

import { useMemo, useState } from "react";
import { Modal } from "../ui/Modal";
import { Button } from "../ui/Button";
import { cn } from "../ui/cn";
import { useI18n } from "../../lib/i18n/useI18n";

function ReviewRow({ id, type, sourceName, targets, checked, onToggle }) {
  return (
    <label
      className={cn(
        "flex cursor-pointer items-start gap-3 rounded-xl border px-3 py-2.5 transition",
        checked ? "border-zinc-300 bg-white" : "border-zinc-200/70 bg-zinc-50/50 opacity-70",
      )}
    >
      <input type="checkbox" checked={checked} onChange={onToggle} className="mt-1 h-4 w-4 shrink-0 rounded border-zinc-300" />
      <div className="min-w-0 flex-1 space-y-1">
        <div className="text-xs font-semibold uppercase tracking-wide text-zinc-500">{type}</div>
        <div className="text-sm font-semibold text-zinc-900">{sourceName}</div>
        <div className="space-y-1 text-xs text-zinc-600">
          {targets.map(({ locale, preview }) => (
            <div key={locale}>
              <span className="font-semibold text-zinc-700">{locale}:</span> {preview || "—"}
            </div>
          ))}
        </div>
      </div>
      <span className="shrink-0 text-[10px] text-zinc-400">#{id}</span>
    </label>
  );
}

function TranslationReviewBody({ rows, categories, items, onConfirm, busy, t, onClose }) {
  const [selected, setSelected] = useState(() => new Set(rows.map((r) => r.key)));

  const effectiveSelected = selected.size ? selected : new Set(rows.map((r) => r.key));

  function toggle(key) {
    setSelected((prev) => {
      const base = prev.size ? prev : new Set(rows.map((r) => r.key));
      const next = new Set(base);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  function selectAll(on) {
    setSelected(on ? new Set(rows.map((r) => r.key)) : new Set());
  }

  async function handleConfirm(all) {
    const keys = all ? new Set(rows.map((r) => r.key)) : effectiveSelected;
    const catIds = new Set(
      [...keys].filter((k) => k.startsWith("category:")).map((k) => Number(k.split(":")[1])),
    );
    const itemIds = new Set(
      [...keys].filter((k) => k.startsWith("item:")).map((k) => Number(k.split(":")[1])),
    );
    await onConfirm?.({
      categories: categories.filter((c) => catIds.has(Number(c.id))),
      items: items.filter((it) => itemIds.has(Number(it.id))),
    });
  }

  return (
    <>
      <div className="max-h-[min(60vh,480px)] space-y-2 overflow-y-auto pe-1">
        {rows.length === 0 ? (
          <div className="text-sm text-zinc-600">{t("menuLanguages.translateDone")}</div>
        ) : (
          rows.map((row) => (
            <ReviewRow
              key={row.key}
              id={row.id}
              type={row.type === "category" ? t("cat.name") : t("common.item")}
              sourceName={row.sourceName}
              targets={row.targets}
              checked={effectiveSelected.has(row.key)}
              onToggle={() => toggle(row.key)}
            />
          ))
        )}
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button type="button" disabled={busy || !rows.length} loading={busy} onClick={() => handleConfirm(false)}>
          {t("menuLanguages.reviewSaveSelected")}
        </Button>
        <Button type="button" variant="secondary" disabled={busy || !rows.length} onClick={() => handleConfirm(true)}>
          {t("menuLanguages.reviewSaveAll")}
        </Button>
        <Button type="button" variant="ghost" disabled={busy} onClick={() => selectAll(effectiveSelected.size < rows.length)}>
          {effectiveSelected.size < rows.length ? t("items.bulk.selectAll") : t("common.cancel")}
        </Button>
        <Button type="button" variant="ghost" disabled={busy} onClick={onClose}>
          {t("menuLanguages.reviewCancel")}
        </Button>
      </div>
    </>
  );
}

/**
 * Review AI translation results before persisting to the API.
 */
export default function TranslationReviewModal({
  open,
  onClose,
  categories = [],
  items = [],
  catalog,
  targetLocales = [],
  onConfirm,
  busy = false,
}) {
  const { t } = useI18n();
  const rows = useMemo(() => {
    const out = [];
    for (const cat of categories) {
      const source = catalog?.categories?.find((c) => String(c.id) === String(cat.id));
      const targets = targetLocales.map((loc) => ({
        locale: loc.toUpperCase(),
        preview: cat?.translations?.[loc]?.name ?? "",
      }));
      out.push({
        key: `category:${cat.id}`,
        type: "category",
        id: cat.id,
        sourceName: source?.name ?? `#${cat.id}`,
        targets,
      });
    }
    for (const it of items) {
      const source = catalog?.items?.find((row) => String(row.id) === String(it.id));
      const targets = targetLocales.map((loc) => {
        const bucket = it?.translations?.[loc] ?? {};
        const preview = [bucket.name, bucket.description].filter(Boolean).join(" · ");
        return { locale: loc.toUpperCase(), preview };
      });
      out.push({
        key: `item:${it.id}`,
        type: "item",
        id: it.id,
        sourceName: source?.name ?? `#${it.id}`,
        targets,
      });
    }
    return out;
  }, [categories, items, catalog, targetLocales]);

  const rowsKey = rows.map((r) => r.key).join("|");

  return (
    <Modal
      open={open}
      title={t("menuLanguages.reviewTitle")}
      description={t("menuLanguages.reviewDesc")}
      onClose={() => {
        if (busy) return;
        onClose?.();
      }}
    >
      {open ? (
        <TranslationReviewBody
          key={rowsKey}
          rows={rows}
          categories={categories}
          items={items}
          onConfirm={onConfirm}
          busy={busy}
          t={t}
          onClose={() => {
            if (busy) return;
            onClose?.();
          }}
        />
      ) : null}
    </Modal>
  );
}
