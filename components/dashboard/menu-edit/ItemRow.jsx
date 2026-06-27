"use client";

import AssetImage from "../../ui/AssetImage";

export default function ItemRow({ item, formatPrice, unavailableLabel }) {
  const initials = (item.name.trim()[0] ?? "I").toUpperCase();
  return (
    <div
      className={`flex items-center justify-between gap-4 rounded-lg border border-zinc-200 bg-white px-4 py-3 ${
        item.available ? "" : "opacity-70"
      }`}
    >
      <div className="flex min-w-0 items-center gap-3">
        <div className="h-11 w-11 shrink-0 overflow-hidden rounded-md border border-zinc-200 bg-zinc-50">
          {item.image || item.imageUrl ? (
            <AssetImage
              storedRef={item.image || item.imageUrl}
              alt=""
              className="h-full w-full object-cover"
            />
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
