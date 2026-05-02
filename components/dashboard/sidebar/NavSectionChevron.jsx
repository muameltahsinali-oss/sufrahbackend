"use client";

import { cn } from "../../ui/cn";

export default function NavSectionChevron({ expanded, className }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={cn("h-4 w-4 shrink-0 text-ash transition-transform", expanded ? "rotate-180" : "", className)}
      fill="none"
      aria-hidden="true"
    >
      <path d="M7 10l5 5 5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
