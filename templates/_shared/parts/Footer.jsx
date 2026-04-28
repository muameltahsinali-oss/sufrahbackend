"use client";

import { cn } from "../../../components/ui/cn";

export default function Footer({ tone = "light", note }) {
  const isDark = tone === "dark" || tone === "neon";
  return (
    <div className={cn("mt-10 text-center text-xs", isDark ? "text-zinc-500" : "text-zinc-500")}>
      {note ? <div className={cn("mb-2 italic", isDark ? "text-zinc-400" : "text-zinc-500")}>{note}</div> : null}
      مشغّل بواسطة <span className={cn("font-semibold", isDark ? "text-zinc-300" : "text-zinc-800")}>طاولة</span>
    </div>
  );
}
