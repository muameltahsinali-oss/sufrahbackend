"use client";

import Link from "next/link";
import { Flame } from "lucide-react";

export default function MallFeaturedBanner({
  href,
  coverImage,
  badgeLabel,
  title,
  description,
  ctaLabel,
  onClick,
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className="group relative block overflow-hidden rounded-2xl bg-slate-900 shadow-md ring-1 ring-slate-900/10"
    >
      <div className="relative aspect-[2.35/1]">
        {coverImage ? (
          <img
            src={coverImage}
            alt=""
            className="absolute inset-0 h-full w-full object-cover opacity-60 transition duration-500 group-hover:scale-105"
          />
        ) : null}
        <div className="absolute inset-0 bg-gradient-to-l from-black/92 via-black/55 to-black/20" />
        <div className="absolute inset-0 flex flex-col items-start justify-center p-5 text-start text-white">
          <span className="mb-2 inline-flex w-fit items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-bold backdrop-blur-sm">
            <Flame className="h-3 w-3 text-amber-300" />
            {badgeLabel}
          </span>
          <h2 className="text-xl font-extrabold leading-tight">{title}</h2>
          {description ? (
            <p className="mt-1 max-w-[85%] line-clamp-2 text-xs text-white/85">{description}</p>
          ) : null}
          <span className="mt-3 inline-flex w-fit rounded-xl bg-brand px-4 py-2 text-xs font-bold text-white shadow">
            {ctaLabel}
          </span>
        </div>
      </div>
    </Link>
  );
}
