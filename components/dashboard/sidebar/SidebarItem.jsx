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
    "group flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition",
    nested && "ms-1 border-s-2 border-transparent ps-3",
    disabled
      ? "cursor-not-allowed opacity-50"
      : active
        ? nested
          ? "border-brand/30 bg-mist text-ink shadow-sm"
          : "bg-mist text-ink shadow-sm"
        : "text-graphite hover:bg-mist",
    nested && !disabled && !active && "hover:border-black/10",
  );

  if (disabled) {
    return (
      <div className={cls} aria-disabled="true">
        <SidebarIcon name={icon} className={active ? "text-ink" : ""} />
        <span className="flex min-w-0 flex-1 items-center gap-1.5 truncate">
          {label}
          {locked ? <LockIcon className={active ? "text-ink" : ""} /> : null}
        </span>
      </div>
    );
  }

  return (
    <Link href={href} onClick={onClick} className={cls} target={target} rel={target === "_blank" ? "noopener noreferrer" : undefined}>
      <SidebarIcon name={icon} className={active ? "text-ink" : ""} />
      <span className="flex min-w-0 flex-1 items-center gap-1.5 truncate">
        {label}
        {locked ? <LockIcon className={active ? "text-ink" : ""} /> : null}
      </span>
    </Link>
  );
}
