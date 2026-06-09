"use client";

import { Button } from "../../ui/Button";

export default function FloatingBulkBar({
  open,
  t,
  selectedCount,
  busy = false,
  onSelectAll,
  onDiscount,
  onClearDiscount,
  onDeleteSelected,
  onExit,
}) {
  if (!open) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center px-4">
      <div className="pointer-events-auto flex w-full max-w-3xl flex-col gap-2 rounded-2xl border border-zinc-200/80 bg-white/95 p-3 shadow-lg backdrop-blur sm:flex-row sm:items-center sm:justify-between">
        <div className="text-sm font-semibold text-zinc-900">
          {t("items.bulk.selectedCount", { count: selectedCount })}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="ghost" size="sm" disabled={busy} onClick={onSelectAll}>
            {t("items.bulk.selectAll")}
          </Button>
          <Button type="button" variant="secondary" size="sm" disabled={busy} onClick={onDiscount}>
            {t("items.bulk.discount")}
          </Button>
          <Button type="button" variant="ghost" size="sm" disabled={busy} onClick={onClearDiscount}>
            {t("items.bulk.clearDiscount")}
          </Button>
          {selectedCount > 0 ? (
            <Button type="button" variant="danger" size="sm" disabled={busy} onClick={onDeleteSelected}>
              {t("items.bulk.deleteSelected")}
            </Button>
          ) : null}
          <Button type="button" variant="ghost" size="sm" disabled={busy} onClick={onExit}>
            {t("common.cancel")}
          </Button>
        </div>
      </div>
    </div>
  );
}
