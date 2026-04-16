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
 * @param {boolean} [props.lockPro]
 * @param {() => void} props.onSelect
 * @param {() => void} props.onPreview
 * @param {boolean} [props.priorityImage]
 */
export function TemplateCard({ template, selected, lockPro, onSelect, onPreview, priorityImage }) {
  const { t } = useI18n();
  const name = t(`tmpl.catalog.${template.id}.name`);
  const displayName = name.startsWith("tmpl.catalog.") ? template.name : name;
  const desc = t(`tmpl.catalog.${template.id}.desc`);
  const displayDesc = desc.startsWith("tmpl.catalog.") ? template.description : desc;

  return (
    <article
      aria-labelledby={`tmpl-title-${template.id}`}
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-2xl border bg-white transition duration-300 dark:bg-zinc-950",
        selected
          ? "border-zinc-900 shadow-[0_0_0_1px_rgba(24,24,27,1),0_12px_40px_-12px_rgba(24,24,27,0.35)] ring-2 ring-zinc-900/15 dark:border-white dark:shadow-[0_0_0_1px_rgba(255,255,255,1),0_12px_40px_-12px_rgba(0,0,0,0.5)] dark:ring-white/20"
          : "border-zinc-200/80 shadow-soft hover:z-[1] hover:scale-[1.02] hover:border-zinc-300/90 hover:shadow-[0_20px_50px_-24px_rgba(24,24,27,0.45)] dark:border-white/10 dark:hover:border-white/20",
      )}
      onClick={(e) => {
        if (e.target.closest("[data-preview]")) return;
        onSelect();
      }}
      data-selected={selected ? "true" : "false"}
    >
      {template.recommended ? (
        <div className="pointer-events-none absolute left-3 top-3 z-20 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-white shadow-sm">
          {t("common.recommended")}
        </div>
      ) : null}

      {selected ? (
        <div
          className="pointer-events-none absolute right-3 top-3 z-20 flex h-8 w-8 items-center justify-center rounded-full bg-zinc-900 text-white shadow-md dark:bg-white dark:text-zinc-950"
          aria-hidden="true"
        >
          <CheckIcon className="h-4 w-4" />
        </div>
      ) : null}

      {lockPro && !selected ? (
        <div className="pointer-events-none absolute right-3 top-3 z-20 rounded-full bg-zinc-900/90 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white backdrop-blur-sm dark:bg-white/90 dark:text-zinc-950">
          {t("common.pro")}
        </div>
      ) : null}

      <div className="relative aspect-[4/3] w-full overflow-hidden bg-zinc-100 dark:bg-zinc-900">
        {/* eslint-disable-next-line @next/next/no-img-element -- remote Unsplash URLs; avoids next.config remotePatterns */}
        <img
          src={template.previewSrc}
          alt=""
          width={800}
          height={600}
          loading={priorityImage ? "eager" : "lazy"}
          decoding="async"
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />

        {/* Desktop: overlay actions */}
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
              className="flex-1 bg-white/95 text-zinc-900 shadow-lg hover:bg-white dark:bg-zinc-100"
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
          <h3 id={`tmpl-title-${template.id}`} className="text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
            {displayName}
          </h3>
          <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
            {displayDesc}
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {template.tags.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center rounded-lg bg-zinc-100 px-2 py-0.5 text-[11px] font-medium text-zinc-700 dark:bg-white/10 dark:text-zinc-300"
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

      {/* Touch: explicit actions */}
      <div
        className="mt-auto flex gap-2 border-t border-zinc-100 p-3 dark:border-white/10 [@media(hover:hover)]:hidden"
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
