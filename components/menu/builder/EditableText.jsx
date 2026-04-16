"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "../../ui/cn";

export default function EditableText({
  value,
  placeholder = "",
  className = "",
  style,
  enabled,
  onCommit,
  as = "div",
}) {
  const Comp = as;
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(String(value ?? ""));
  const inputRef = useRef(null);

  useEffect(() => {
    if (!editing) return;
    const id = window.setTimeout(() => inputRef.current?.focus(), 0);
    return () => window.clearTimeout(id);
  }, [editing]);

  const shown = useMemo(() => {
    const s = String(editing ? draft : value ?? "").trim();
    return s || placeholder;
  }, [editing, draft, value, placeholder]);

  if (!enabled) {
    return (
      <Comp className={className} style={style}>
        {shown}
      </Comp>
    );
  }

  return (
    <Comp
      className={cn(
        "group relative",
        className,
      )}
      style={style}
    >
      {editing ? (
        <input
          ref={inputRef}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={() => {
            setEditing(false);
            onCommit?.(draft);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              setEditing(false);
              onCommit?.(draft);
            }
            if (e.key === "Escape") {
              e.preventDefault();
              setEditing(false);
              setDraft(String(value ?? ""));
            }
          }}
          className={cn(
            "w-full rounded-lg border border-zinc-200 bg-white px-2 py-1 text-sm outline-none",
            "focus:ring-2 focus:ring-zinc-900/10",
            "dark:border-white/10 dark:bg-zinc-950 dark:focus:ring-white/10",
          )}
        />
      ) : (
        <button
          type="button"
          onClick={() => {
            setDraft(String(value ?? ""));
            setEditing(true);
          }}
          className={cn(
            "inline-flex max-w-full items-center gap-2 text-left",
            "rounded-lg px-1 -mx-1 transition",
            "hover:bg-zinc-100 dark:hover:bg-white/10",
          )}
          title="Click to edit"
        >
          <span className={cn("truncate", String(value ?? "").trim() ? "" : "opacity-60")}>{shown}</span>
          <span className="pointer-events-none text-xs font-semibold text-zinc-400 opacity-0 transition group-hover:opacity-100 dark:text-zinc-500">
            Edit
          </span>
        </button>
      )}
    </Comp>
  );
}

