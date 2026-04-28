"use client";

import { FloatingInput } from "../../components/ui/FloatingInput";
import { cn } from "../../components/ui/cn";

/**
 * Read/write helpers for dot-paths like "extras.heroBadge" or "cover".
 */
function getByPath(obj, path) {
  const parts = String(path || "").split(".").filter(Boolean);
  let cur = obj;
  for (const p of parts) {
    if (cur == null) return undefined;
    cur = cur[p];
  }
  return cur;
}

function setByPath(draft, path, value) {
  const parts = String(path || "").split(".").filter(Boolean);
  if (parts.length === 0) return draft;
  const next = { ...draft };
  let cur = next;
  for (let i = 0; i < parts.length - 1; i += 1) {
    const k = parts[i];
    const existing = cur[k];
    cur[k] = existing && typeof existing === "object" ? { ...existing } : {};
    cur = cur[k];
  }
  cur[parts[parts.length - 1]] = value;
  return next;
}

/**
 * Render an editor inspector panel from a schema. Used by the visual editor
 * to expose template-specific knobs without hardcoded if/else branches.
 *
 * @param {Object} props
 * @param {Array}  props.fields            schema array (kind/path/label/section/options)
 * @param {Object} props.draft             current settings draft
 * @param {Function(Function)} props.onPatch  patchDraft(updater)
 * @param {string} [props.sectionFilter]   if set, only renders fields with field.section === sectionFilter
 * @param {string} [props.title]           optional panel heading
 * @param {string} [props.emptyHint]       message when no fields match
 */
export default function DynamicInspector({
  fields,
  draft,
  onPatch,
  sectionFilter,
  title,
  emptyHint = "لا توجد إعدادات لهذا القسم",
}) {
  const list = Array.isArray(fields) ? fields : [];
  const filtered = sectionFilter ? list.filter((f) => f && (f.section || null) === sectionFilter) : list;

  if (filtered.length === 0) {
    return (
      <div className="rounded-2xl border border-zinc-200/70 bg-white p-4 text-sm text-zinc-600">
        {emptyHint}
      </div>
    );
  }

  return (
    <div className="space-y-3 rounded-2xl border border-zinc-200/70 bg-white p-4">
      {title ? <div className="text-sm font-semibold text-zinc-900">{title}</div> : null}
      {filtered.map((field, idx) => {
        const path = String(field.path || "");
        const value = getByPath(draft, path);
        const apply = (next) => onPatch((s) => setByPath(s, path, next));
        const inputId = `inspector-${path.replace(/\./g, "-")}-${idx}`;

        if (field.kind === "textarea") {
          return (
            <div key={`${path}-${idx}`} className="space-y-1">
              <label htmlFor={inputId} className="text-xs font-semibold text-zinc-500">{field.label}</label>
              <textarea
                id={inputId}
                value={String(value ?? "")}
                onChange={(e) => apply(e.target.value)}
                rows={3}
                className={cn(
                  "w-full resize-y rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 shadow-sm",
                  "outline-none transition focus:border-zinc-300 focus:ring-2 focus:ring-zinc-900/10",
                )}
              />
            </div>
          );
        }

        if (field.kind === "image") {
          return (
            <div key={`${path}-${idx}`} className="space-y-2">
              <FloatingInput
                id={inputId}
                label={field.label}
                value={String(value ?? "")}
                onChange={(e) => apply(e.target.value)}
                placeholder="https://…"
              />
              {value ? (
                <div className="overflow-hidden rounded-lg border border-zinc-200 bg-zinc-50">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={String(value)} alt="" className="h-24 w-full object-cover" />
                </div>
              ) : null}
            </div>
          );
        }

        if (field.kind === "color") {
          return (
            <div key={`${path}-${idx}`} className="flex items-center gap-3">
              <input
                type="color"
                value={String(value ?? "#000000")}
                onChange={(e) => apply(e.target.value)}
                className="h-10 w-14 cursor-pointer rounded-xl border border-zinc-200 bg-white p-1 shadow-sm"
                aria-label={field.label}
              />
              <FloatingInput
                id={inputId}
                label={field.label}
                value={String(value ?? "")}
                onChange={(e) => apply(e.target.value)}
              />
            </div>
          );
        }

        if (field.kind === "select") {
          const options = Array.isArray(field.options) ? field.options : [];
          return (
            <div key={`${path}-${idx}`} className="space-y-1">
              <label htmlFor={inputId} className="text-xs font-semibold text-zinc-500">{field.label}</label>
              <select
                id={inputId}
                value={String(value ?? "")}
                onChange={(e) => apply(e.target.value)}
                className="h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm shadow-sm outline-none"
              >
                {options.map((o) => (
                  <option key={String(o.value)} value={String(o.value)}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>
          );
        }

        if (field.kind === "number") {
          return (
            <div key={`${path}-${idx}`}>
              <FloatingInput
                id={inputId}
                label={field.label}
                type="number"
                value={String(value ?? "")}
                onChange={(e) => apply(Number(e.target.value || 0))}
              />
            </div>
          );
        }

        return (
          <div key={`${path}-${idx}`}>
            <FloatingInput
              id={inputId}
              label={field.label}
              value={String(value ?? "")}
              onChange={(e) => apply(e.target.value)}
            />
          </div>
        );
      })}
    </div>
  );
}
