"use client";

import { Button } from "../../ui/Button";
import { Switch } from "../../ui/Switch";
import { cn } from "../../ui/cn";
import { hasItemSale } from "../../../lib/menu/itemPricing";
import AssetImage from "../../ui/AssetImage";

function ItemTableRow({
  item,
  initials,
  formatPrice,
  t,
  toggleAvailability,
  openEdit,
  askDelete,
  onPickLibrary,
  selectionMode = false,
  selected = false,
  onToggleSelect,
  coverageLabel = "",
}) {
  return (
    <tr className="border-b border-zinc-100 last:border-b-0 transition hover:bg-zinc-50/80">
      {selectionMode ? (
        <td className="w-10 px-2 py-2 align-middle">
          <input
            type="checkbox"
            checked={selected}
            onChange={() => onToggleSelect?.(item.id)}
            className="h-4 w-4 rounded border-zinc-300"
            aria-label={t("items.bulk.select")}
          />
        </td>
      ) : null}
      <td className="w-12 px-2 py-2 align-middle">
        <div className="relative h-9 w-9 overflow-hidden rounded-lg border border-zinc-200 bg-zinc-50">
          {item.image || item.imageUrl ? (
            <AssetImage
              storedRef={item.image || item.imageUrl}
              alt=""
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-[10px] font-semibold text-zinc-500">
              {initials}
            </div>
          )}
          {!item.image && !item.imageUrl && onPickLibrary ? (
            <button
              type="button"
              onClick={() => onPickLibrary(item)}
              className="absolute inset-0 flex items-center justify-center bg-zinc-900/0 text-[9px] font-semibold text-white opacity-0 transition hover:bg-zinc-900/55 hover:opacity-100"
              title={t("mediaLibrary.choose")}
            >
              {t("mediaLibrary.choose")}
            </button>
          ) : null}
        </div>
      </td>
      <td className="min-w-[10rem] px-2 py-2 align-middle">
        <div className="truncate text-sm font-semibold text-zinc-900">{item.name}</div>
        {coverageLabel ? (
          <div className="mt-0.5 text-[10px] font-medium text-amber-700">{coverageLabel}</div>
        ) : null}
        <div className="mt-0.5 font-mono text-[11px] text-zinc-400 tabular-nums sm:hidden">#{item.id}</div>
      </td>
      <td className="hidden w-16 px-2 py-2 align-middle sm:table-cell">
        <span className="font-mono text-[11px] text-zinc-400 tabular-nums">#{item.id}</span>
      </td>
      <td className="w-28 px-2 py-2 align-middle whitespace-nowrap">
        {hasItemSale(item) ? (
          <div className="flex flex-col gap-0.5">
            <span className="text-sm font-semibold text-emerald-700">{formatPrice(item.price)}</span>
            <span className="text-xs line-through text-zinc-400">{formatPrice(item.compareAtPrice)}</span>
          </div>
        ) : (
          <span className="text-sm font-medium text-zinc-800">{formatPrice(item.price)}</span>
        )}
      </td>
      <td className="w-24 px-2 py-2 align-middle">
        <Switch
          checked={item.available}
          onChange={() => toggleAvailability(item)}
          label={t("items.toggleForName", { name: item.name })}
        />
      </td>
      <td className="w-32 px-2 py-2 align-middle">
        <div className="flex items-center justify-end gap-1">
          <Button type="button" variant="ghost" size="sm" onClick={() => openEdit(item)}>
            {t("common.edit")}
          </Button>
          <Button type="button" variant="danger" size="sm" onClick={() => askDelete(item)}>
            {t("common.delete")}
          </Button>
        </div>
      </td>
    </tr>
  );
}

export default function ItemCatalogTable({
  items,
  formatPrice,
  t,
  toggleAvailability,
  openEdit,
  askDelete,
  onPickLibrary,
  selectionMode = false,
  selectedItemIds,
  onToggleSelect,
  formatCoverageBadge,
  className,
}) {
  if (!items.length) return null;

  return (
    <div className={cn("overflow-x-auto rounded-xl border border-zinc-200/70 bg-white", className)}>
      <table className="w-full min-w-[40rem] text-sm">
        <thead className="border-b border-zinc-200/80 bg-zinc-50/90 text-xs font-semibold uppercase tracking-wide text-zinc-500">
          <tr>
            {selectionMode ? <th className="w-10 px-2 py-2.5 text-start">{t("items.bulk.select")}</th> : null}
            <th className="w-12 px-2 py-2.5 text-start" aria-hidden="true" />
            <th className="px-2 py-2.5 text-start">{t("common.name")}</th>
            <th className="hidden w-16 px-2 py-2.5 text-start sm:table-cell">{t("items.idLabel")}</th>
            <th className="w-28 px-2 py-2.5 text-start">{t("items.table.price")}</th>
            <th className="w-24 px-2 py-2.5 text-start">{t("items.table.available")}</th>
            <th className="w-32 px-2 py-2.5 text-end">{t("items.table.actions")}</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => {
            const initials = (item.name.trim()[0] ?? "I").toUpperCase();
            return (
              <ItemTableRow
                key={item.id}
                item={item}
                initials={initials}
                formatPrice={formatPrice}
                t={t}
                toggleAvailability={toggleAvailability}
                openEdit={openEdit}
                askDelete={askDelete}
                onPickLibrary={onPickLibrary}
                selectionMode={selectionMode}
                selected={selectedItemIds?.has(item.id)}
                onToggleSelect={onToggleSelect}
                coverageLabel={
                  formatCoverageBadge
                    ? formatCoverageBadge(item)
                      ? t("items.translation.missing", { locales: formatCoverageBadge(item) })
                      : ""
                    : ""
                }
              />
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
