"use client";

import { cn } from "../ui/cn";
import { Button } from "../ui/Button";
import { useI18n } from "../../lib/i18n/useI18n";

function tagI18nKey(tag) {
  const s = String(tag).trim().toLowerCase().replace(/-/g, "_").replace(/\s+/g, "_");
  return `tmpl.tag.${s}`;
}

function CheckIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <path
        d="M20 6L9 17l-5-5"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * @param {object} props
 * @param {{ id: string; name: string; description: string; tags: string[]; previewSrc: string; previewAlt?: string; recommended?: boolean }} props.template
 * @param {boolean} props.selected
 * @param {boolean} [props.isCurrent]
 * @param {boolean} [props.lockPro]
 * @param {() => void} props.onSelect
 * @param {() => void} props.onPreview
 */
export function TemplateCard({ template, selected, isCurrent, lockPro, onSelect, onPreview }) {
  const { t } = useI18n();
  const name = t(`tmpl.catalog.${template.id}.name`);
  const displayName = name.startsWith("tmpl.catalog.") ? template.name : name;
  const desc = t(`tmpl.catalog.${template.id}.desc`);
  const displayDesc = desc.startsWith("tmpl.catalog.") ? template.description : desc;
  const previewSrc = String(template.previewSrc || "").trim();

  return (
    <article
      aria-labelledby={`tmpl-title-${template.id}`}
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-2xl border bg-white transition duration-300",
        selected
          ? "border-zinc-900 shadow-[0_0_0_1px_rgba(24,24,27,1),0_12px_40px_-12px_rgba(24,24,27,0.35)] ring-2 ring-zinc-900/15"
          : "border-zinc-200/80 shadow-soft hover:z-[1] hover:scale-[1.02] hover:border-zinc-300/90 hover:shadow-[0_20px_50px_-24px_rgba(24,24,27,0.45)]",
      )}
      onClick={(e) => {
        if (e.target.closest("[data-preview]")) return;
        onSelect();
      }}
      data-selected={selected ? "true" : "false"}
    >
      {template.recommended ? (
        <div className="pointer-events-none absolute start-3 top-3 z-20 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-white shadow-sm">
          {t("common.recommended")}
        </div>
      ) : null}

      {isCurrent ? (
        <div className="pointer-events-none absolute start-3 top-3 z-20 rounded-full bg-emerald-600 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-white shadow-sm">
          {t("tmpl.currentBadge")}
        </div>
      ) : null}

      {selected ? (
        <div
          className="pointer-events-none absolute end-3 top-3 z-20 flex h-8 w-8 items-center justify-center rounded-full bg-zinc-900 text-white shadow-md"
          aria-hidden="true"
        >
          <CheckIcon className="h-4 w-4" />
        </div>
      ) : null}

      {lockPro && !selected ? (
        <div className="pointer-events-none absolute end-3 top-3 z-20 rounded-full bg-zinc-900/90 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white backdrop-blur-sm">
          {t("common.pro")}
        </div>
      ) : null}

      <div className="relative aspect-[4/3] w-full overflow-hidden bg-zinc-100">
        {previewSrc ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={previewSrc}
            alt={template.previewAlt || displayName}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-b from-zinc-200 via-zinc-100 to-white text-sm text-zinc-500">
            {displayName}
          </div>
        )}

        <div
          className={cn(
            "pointer-events-none absolute inset-0 flex items-end justify-center bg-gradient-to-t from-black/65 via-black/25 to-transparent p-4",
            "opacity-0 transition duration-300 group-hover:opacity-100",
            "[@media(hover:none)]:hidden",
          )}
        >
          <div className="pointer-events-auto flex w-full max-w-[280px] translate-y-2 gap-2 opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              data-preview
              className="flex-1 bg-white/95 text-zinc-900 shadow-lg hover:bg-white"
              onClick={(e) => {
                e.stopPropagation();
                onPreview();
              }}
            >
              {t("common.preview")}
            </Button>
            <Button
              type="button"
              size="sm"
              className="flex-1 shadow-lg"
              onClick={(e) => {
                e.stopPropagation();
                onSelect();
              }}
            >
              {t("common.select")}
            </Button>
          </div>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <div>
          <h3 id={`tmpl-title-${template.id}`} className="text-base font-semibold tracking-tight text-zinc-900">
            {displayName}
          </h3>
          <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-zinc-600">
            {displayDesc}
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {template.tags.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center rounded-lg bg-zinc-100 px-2 py-0.5 text-[11px] font-medium text-zinc-700"
            >
              {(() => {
                const tk = tagI18nKey(tag);
                const tr = t(tk);
                return tr === tk ? tag : tr;
              })()}
            </span>
          ))}
        </div>
      </div>

      <div
        className="mt-auto flex gap-2 border-t border-zinc-100 p-3 [@media(hover:hover)]:hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <Button
          type="button"
          variant="secondary"
          size="sm"
          data-preview
          className="flex-1"
          onClick={onPreview}
        >
          {t("common.preview")}
        </Button>
        <Button type="button" size="sm" className="flex-1" onClick={onSelect}>
          {t("common.select")}
        </Button>
      </div>
    </article>
  );
}
