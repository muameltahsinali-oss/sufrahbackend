"use client";

import Link from "next/link";
import { cn } from "../../ui/cn";
import SidebarIcon from "./SidebarIcons";

function LockIcon({ className }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={14}
      height={14}
      className={cn("inline-block h-3.5 w-3.5 max-h-[14px] max-w-[14px] shrink-0 text-current opacity-60", className)}
      fill="none"
      aria-hidden="true"
    >
      <path d="M7 11V8a5 5 0 0 1 10 0v3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <rect x="5" y="11" width="14" height="10" rx="2" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}

export default function SidebarItem({ href, icon, label, active, disabled, locked, nested, target, onClick }) {
  const cls = cn(
    "group relative flex items-center gap-2.5 rounded-xl py-2 text-sm transition duration-150",
    nested ? "ms-3 min-h-[40px] pe-2 ps-8" : "min-h-[42px] px-2.5",
    disabled
      ? "cursor-not-allowed opacity-45"
      : active
        ? cn(
            "font-semibold text-ink",
            "before:absolute before:inset-y-1.5 before:w-[3px] before:rounded-full before:bg-brand",
            nested ? "before:start-[1.15rem] bg-brand/[0.08]" : "before:start-0 bg-brand/[0.06]",
          )
        : "font-medium text-graphite hover:bg-black/[0.035] hover:text-ink",
  );

  const iconCls = cn(
    "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition",
    disabled
      ? "text-ash"
      : active
        ? "bg-brand/12 text-brand"
        : "text-ash group-hover:bg-black/[0.04] group-hover:text-graphite",
  );

  const body = (
    <>
      <span className={iconCls}>
        <SidebarIcon name={icon} className="h-[17px] w-[17px]" />
      </span>
      <span className="flex min-w-0 flex-1 items-center gap-1.5 truncate leading-snug">
        {label}
        {locked ? <LockIcon className={active ? "text-ink" : ""} /> : null}
      </span>
    </>
  );

  if (disabled) {
    return (
      <div className={cls} aria-disabled="true">
        {body}
      </div>
    );
  }

  return (
    <Link
      href={href}
      onClick={onClick}
      className={cls}
      target={target}
      rel={target === "_blank" ? "noopener noreferrer" : undefined}
      aria-current={active ? "page" : undefined}
    >
      {body}
    </Link>
  );
}
