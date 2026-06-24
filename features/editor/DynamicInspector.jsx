"use client";

import { useState } from "react";
import { FloatingInput } from "../../components/ui/FloatingInput";
import { Button } from "../../components/ui/Button";
import { cn } from "../../components/ui/cn";
import { uploadMenuImage } from "../../lib/api/menuAssetUpload";
import { resolveAssetUrl } from "../../lib/api/assetUrl";
import { useI18n } from "../../lib/i18n/useI18n";
import { useToastStore } from "../../components/ui/toastStore";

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

/** Maps editor settings path to API upload kind (logo / cover / item). */
function uploadKindForImagePath(path) {
  const raw = String(path || "").trim().toLowerCase();
  const last = raw.split(".").pop() || raw;
  if (last === "logo" || raw === "logo") return "logo";
  if (last === "cover" || raw === "cover") return "cover";
  return "item";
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
 * @param {string} [props.menuId]          when set, image fields use multipart upload instead of URL-only input
 */
export default function DynamicInspector({
  fields,
  draft,
  onPatch,
  sectionFilter,
  title,
  emptyHint = "لا توجد إعدادات لهذا القسم",
  menuId,
}) {
  const { t, isAr } = useI18n();
  const pushToast = useToastStore((s) => s.push);
  const [uploadBusyPath, setUploadBusyPath] = useState(null);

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
        const fileInputId = `${inputId}-file`;
        const busy = uploadBusyPath === path;

        if (field.kind === "textarea") {
          return (
            <div key={`${path}-${idx}`} className="space-y-1">
              <label htmlFor={inputId} className="text-xs font-semibold text-zinc-500">
                {field.label}
              </label>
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
          if (menuId) {
            return (
              <div key={`${path}-${idx}`} className="space-y-2">
                <div className="text-xs font-semibold text-zinc-700">{field.label}</div>
                {value ? (
                  <div className="overflow-hidden rounded-lg border border-zinc-200 bg-zinc-50">
                    { }
                    <img src={resolveAssetUrl(value)} alt="" className="h-28 w-full object-cover" />
                  </div>
                ) : null}
                <div className="flex flex-wrap items-center gap-2">
                  <label
                    htmlFor={fileInputId}
                    className={cn(
                      "inline-flex min-h-10 cursor-pointer items-center justify-center rounded-xl border px-4 py-2 text-sm font-medium transition",
                      busy ? "cursor-not-allowed border-zinc-200 bg-zinc-100 text-zinc-400" : "border-zinc-300 bg-white text-zinc-800 hover:bg-zinc-50",
                    )}
                  >
                    {busy ? (isAr ? "جارٍ الرفع…" : "Uploading…") : isAr ? "اختيار صورة" : "Choose image"}
                  </label>
                  <input
                    id={fileInputId}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    disabled={busy}
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      e.target.value = "";
                      if (!file || !menuId) return;
                      setUploadBusyPath(path);
                      try {
                        const kind = uploadKindForImagePath(path);
                        const { storedRef } = await uploadMenuImage(menuId, kind, file);
                        apply(storedRef);
                      } catch (err) {
                        pushToast({
                          title: t("items.toast.uploadFail"),
                          message: err?.message || (isAr ? "تعذّر الرفع." : "Upload failed."),
                          variant: "danger",
                        });
                      } finally {
                        setUploadBusyPath(null);
                      }
                    }}
                  />
                  <Button type="button" variant="ghost" size="sm" disabled={!value || busy} onClick={() => apply("")}>
                    {isAr ? "مسح" : "Clear"}
                  </Button>
                </div>
                <p className="text-[11px] text-zinc-500">{isAr ? "يُحفظ الرابط ضمن إعدادات القالب بعد حفظ التعديلات." : "Saved with template settings when you apply changes."}</p>
              </div>
            );
          }

          return (
            <div key={`${path}-${idx}`} className="space-y-2">
              <FloatingInput
                id={inputId}
                label={field.label}
                value={String(value ?? "")}
                onChange={(e) => apply(e.target.value)}
                placeholder={isAr ? "https://…" : "https://…"}
              />
              {value ? (
                <div className="overflow-hidden rounded-lg border border-zinc-200 bg-zinc-50">
                  { }
                  <img src={resolveAssetUrl(value)} alt="" className="h-24 w-full object-cover" />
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
              <label htmlFor={inputId} className="text-xs font-semibold text-zinc-500">
                {field.label}
              </label>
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

        if (field.kind === "key-value-list") {
          const rows = Array.isArray(value) ? value : [];
          const keys = Array.isArray(field.keys) && field.keys.length > 0 ? field.keys : ["id", "label", "target"];
          return (
            <div key={`${path}-${idx}`} className="space-y-2">
              <div className="text-xs font-semibold text-zinc-500">{field.label}</div>
              {rows.length === 0 ? (
                <div className="rounded-xl border border-dashed border-zinc-300 bg-zinc-50 px-3 py-3 text-xs text-zinc-500">
                  {isAr ? "لا توجد عناصر بعد" : "No items yet"}
                </div>
              ) : (
                rows.map((row, ridx) => (
                  <div key={`${path}-${idx}-${ridx}`} className="grid gap-2 rounded-xl border border-zinc-200/70 bg-white p-2">
                    {keys.map((k) => (
                      <FloatingInput
                        key={`${path}-${idx}-${ridx}-${k}`}
                        id={`${inputId}-${ridx}-${k}`}
                        label={k}
                        value={String(row?.[k] ?? "")}
                        onChange={(e) => {
                          const next = [...rows];
                          const cur = next[ridx] && typeof next[ridx] === "object" ? { ...next[ridx] } : {};
                          cur[k] = e.target.value;
                          next[ridx] = cur;
                          apply(next);
                        }}
                      />
                    ))}
                  </div>
                ))
              )}
            </div>
          );
        }

        return (
          <div key={`${path}-${idx}`} className="space-y-1">
            <FloatingInput
              id={inputId}
              label={field.label}
              value={String(value ?? "")}
              onChange={(e) => apply(e.target.value)}
            />
            {field.hintKey ? (
              <p className="text-[11px] leading-relaxed text-zinc-500">{t(field.hintKey)}</p>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
