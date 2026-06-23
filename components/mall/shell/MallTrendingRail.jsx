"use client";

import Link from "next/link";
import { TrendingUp } from "lucide-react";
import { resolveMallAsset } from "../mallExperienceUtils";

export default function MallTrendingRail({ title, items = [], mallSlug, formatPrice }) {
  if (!items.length) return null;

  return (
    <section>
      <div className="mb-3 flex items-center gap-2">
        <TrendingUp className="h-4 w-4 shrink-0 text-brand" />
        <h2 className="text-base font-extrabold text-slate-900">{title}</h2>
      </div>
      <div className="mall-hide-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 pb-2 snap-x snap-mandatory">
        {items.slice(0, 10).map((item) => {
          const menuSlug = item?.category?.menu?.slug;
          const href = menuSlug ? `/${menuSlug}?mall=${mallSlug}` : null;
          const card = (
            <div className="w-36 shrink-0 snap-start overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
              <div className="aspect-square bg-slate-100">
                {item.image ? (
                  <img
                    src={resolveMallAsset(item.image)}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center bg-brand/5 text-[10px] font-bold text-brand">
                    {String(item.name || "").slice(0, 2)}
                  </div>
                )}
              </div>
              <div className="p-2.5 text-start">
                <p className="line-clamp-2 text-[11px] font-bold text-slate-900">{item.name}</p>
                {item?.category?.menu?.name ? (
                  <p className="mt-0.5 truncate text-[9px] text-slate-500">{item.category.menu.name}</p>
                ) : null}
                <p className="mt-1 text-[10px] font-semibold text-brand">
                  {formatPrice(item.price)}
                </p>
              </div>
            </div>
          );
          return href ? (
            <Link key={item.id} href={href}>
              {card}
            </Link>
          ) : (
            <div key={item.id}>{card}</div>
          );
        })}
      </div>
    </section>
  );
}
