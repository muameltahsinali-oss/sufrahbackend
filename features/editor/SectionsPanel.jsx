"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  closestCenter,
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { restrictToVerticalAxis, restrictToParentElement } from "@dnd-kit/modifiers";

import { cn } from "../../components/ui/cn";
import { Button } from "../../components/ui/Button";
import { FloatingInput } from "../../components/ui/FloatingInput";
import DynamicInspector from "./DynamicInspector";
import { SectionIcon } from "./SectionIcons";
import { getSectionTypeEntry } from "./sectionCatalog";
import { canRemoveSection, sectionLabel } from "./sectionUtils";
import { getTemplateEntry } from "../../templates/registry";

/* ----------------------------------------------------------------------- */
/* Helpers                                                                 */
/* ----------------------------------------------------------------------- */

function readableTypeLabel(type, t) {
  const entry = getSectionTypeEntry(type);
  if (entry) {
    const tr = t(entry.labelKey);
    if (tr && tr !== entry.labelKey) return tr;
  }
  return sectionLabel(type);
}

function rowDisplayName(row, t) {
  if (typeof row?.label === "string" && row.label.trim()) return row.label.trim();
  if (typeof row?.props?.title === "string" && row.props.title.trim()) {
    return row.props.title.trim();
  }
  return readableTypeLabel(row?.type, t);
}

/* ----------------------------------------------------------------------- */
/* Per-type inspector bodies                                               */
/* ----------------------------------------------------------------------- */

function BannerBody({ row, onUpdate, t }) {
  const props = row?.props || {};
  const smartEnabled = props.smartEnabled !== false;
  return (
    <div className="space-y-3">
      <label className="flex items-center gap-2 text-xs text-graphite">
        <input
          type="checkbox"
          checked={smartEnabled}
          onChange={(e) => onUpdate(row.id, { smartEnabled: e.target.checked })}
          className="rounded border-black/20"
        />
        {t("editor.smartBanner.enable")}
      </label>
      <p className="text-[11px] leading-relaxed text-ash">{t("editor.smartBanner.autoHint")}</p>
      <FloatingInput
        id={`sec-${row.id}-new-days`}
        label={t("editor.smartBanner.newItemDays")}
        type="number"
        value={String(props.newItemDays ?? 7)}
        onChange={(e) =>
          onUpdate(row.id, {
            newItemDays: Math.max(1, Math.min(30, Number(e.target.value || 7))),
          })
        }
      />
      <FloatingInput
        id={`sec-${row.id}-badge`}
        label={t("editor.smartBanner.customBadge")}
        value={String(props.badge || "")}
        placeholder={t("editor.smartBanner.optionalPlaceholder")}
        onChange={(e) => onUpdate(row.id, { badge: e.target.value })}
      />
      <FloatingInput
        id={`sec-${row.id}-title`}
        label={t("editor.smartBanner.customTitle")}
        value={String(props.title || "")}
        placeholder={t("editor.smartBanner.optionalPlaceholder")}
        onChange={(e) => onUpdate(row.id, { title: e.target.value })}
      />
      <FloatingInput
        id={`sec-${row.id}-subtitle`}
        label={t("editor.label.subtitle")}
        value={String(props.subtitle || "")}
        onChange={(e) => onUpdate(row.id, { subtitle: e.target.value })}
      />
      <div className="grid gap-3 sm:grid-cols-2">
        <FloatingInput
          id={`sec-${row.id}-cta`}
          label={t("editor.label.cta")}
          value={String(props.ctaLabel || "")}
          onChange={(e) => onUpdate(row.id, { ctaLabel: e.target.value })}
        />
        <FloatingInput
          id={`sec-${row.id}-href`}
          label={t("editor.label.ctaLink")}
          value={String(props.ctaHref || "")}
          onChange={(e) => onUpdate(row.id, { ctaHref: e.target.value })}
        />
      </div>
    </div>
  );
}

function FeaturedBody({ row, onUpdate, items, t }) {
  const props = row?.props || {};
  const selectedIds = Array.isArray(props.itemIds) ? props.itemIds.map(String) : [];
  return (
    <div className="space-y-3">
      <FloatingInput
        id={`sec-${row.id}-title`}
        label={t("editor.label.title")}
        value={String(props.title || "")}
        onChange={(e) => onUpdate(row.id, { title: e.target.value })}
      />
      <FloatingInput
        id={`sec-${row.id}-max`}
        label={t("editor.label.maxItems")}
        type="number"
        value={String(props.maxItems ?? 6)}
        onChange={(e) =>
          onUpdate(row.id, {
            maxItems: Math.max(1, Math.min(24, Number(e.target.value || 1))),
          })
        }
      />
      <div className="text-xs font-semibold text-zinc-500">{t("editor.pickItems")}</div>
      <div className="max-h-56 space-y-2 overflow-auto rounded-xl border border-zinc-200/70 bg-white p-3">
        {items.length === 0 ? (
          <div className="text-sm text-zinc-600">{t("editor.noMenuItems")}</div>
        ) : (
          items.map((it) => (
            <label key={it.id} className="flex items-center gap-3 text-sm text-zinc-800">
              <input
                type="checkbox"
                checked={selectedIds.includes(it.id)}
                onChange={(e) => {
                  const next = e.target.checked
                    ? Array.from(new Set([...selectedIds, it.id]))
                    : selectedIds.filter((x) => x !== it.id);
                  onUpdate(row.id, { itemIds: next });
                }}
              />
              <span className="min-w-0 flex-1 truncate">
                {it.name}{" "}
                <span className="text-xs text-zinc-500">· {it.category}</span>
              </span>
            </label>
          ))
        )}
      </div>
    </div>
  );
}

function GalleryBody({ row, onUpdate, t }) {
  const props = row?.props || {};
  const images = Array.isArray(props.images) ? props.images : [];
  const cols = props.cols === 2 || props.cols === 4 ? props.cols : 3;

  const setImage = (idx, patch) => {
    const next = images.map((img, i) =>
      i === idx ? { ...(img || {}), ...patch } : img,
    );
    onUpdate(row.id, { images: next });
  };
  const addImage = () => onUpdate(row.id, { images: [...images, { url: "", alt: "" }] });
  const removeImage = (idx) =>
    onUpdate(row.id, { images: images.filter((_, i) => i !== idx) });

  return (
    <div className="space-y-3">
      <FloatingInput
        id={`sec-${row.id}-title`}
        label={t("editor.label.title")}
        value={String(props.title || "")}
        onChange={(e) => onUpdate(row.id, { title: e.target.value })}
      />
      <div>
        <div className="mb-1.5 text-xs font-semibold text-zinc-500">{t("editor.label.cols")}</div>
        <div className="inline-flex rounded-xl border border-zinc-200 bg-zinc-50 p-0.5">
          {[2, 3, 4].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => onUpdate(row.id, { cols: n })}
              className={cn(
                "rounded-lg px-3 py-1.5 text-xs font-semibold transition",
                cols === n ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-600",
              )}
            >
              {n}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        {images.map((img, idx) => (
          <div
            key={idx}
            className="grid gap-2 rounded-xl border border-zinc-200/70 bg-white p-2 sm:grid-cols-[1fr_1fr_auto]"
          >
            <FloatingInput
              id={`sec-${row.id}-img-${idx}-url`}
              label={t("editor.label.imageUrl")}
              value={String(img?.url || "")}
              onChange={(e) => setImage(idx, { url: e.target.value })}
            />
            <FloatingInput
              id={`sec-${row.id}-img-${idx}-alt`}
              label={t("editor.label.imageAlt")}
              value={String(img?.alt || "")}
              onChange={(e) => setImage(idx, { alt: e.target.value })}
            />
            <button
              type="button"
              onClick={() => removeImage(idx)}
              className="self-stretch rounded-xl border border-red-200 px-3 text-sm font-semibold text-red-700 transition hover:bg-red-50"
              aria-label={t("editor.sections.delete")}
            >
              ×
            </button>
          </div>
        ))}
        {images.length === 0 ? (
          <div className="rounded-xl border border-dashed border-zinc-300 bg-zinc-50 px-3 py-4 text-center text-xs text-zinc-500">
            {t("editor.gallery.empty")}
          </div>
        ) : null}
        <Button type="button" variant="secondary" onClick={addImage}>
          {t("editor.gallery.addImage")}
        </Button>
      </div>
    </div>
  );
}

function TestimonialsBody({ row, onUpdate, t }) {
  const props = row?.props || {};
  const items = Array.isArray(props.items) ? props.items : [];

  const setItem = (idx, patch) => {
    const next = items.map((it, i) => (i === idx ? { ...(it || {}), ...patch } : it));
    onUpdate(row.id, { items: next });
  };
  const addItem = () =>
    onUpdate(row.id, { items: [...items, { name: "", quote: "", rating: 5 }] });
  const removeItem = (idx) =>
    onUpdate(row.id, { items: items.filter((_, i) => i !== idx) });

  return (
    <div className="space-y-3">
      <FloatingInput
        id={`sec-${row.id}-title`}
        label={t("editor.label.title")}
        value={String(props.title || "")}
        onChange={(e) => onUpdate(row.id, { title: e.target.value })}
      />
      <div className="space-y-2">
        {items.map((it, idx) => (
          <div
            key={idx}
            className="space-y-2 rounded-xl border border-zinc-200/70 bg-white p-3"
          >
            <div className="grid gap-2 sm:grid-cols-[1fr_auto]">
              <FloatingInput
                id={`sec-${row.id}-q-${idx}-name`}
                label={t("editor.testimonials.name")}
                value={String(it?.name || "")}
                onChange={(e) => setItem(idx, { name: e.target.value })}
              />
              <select
                value={String(Math.max(1, Math.min(5, Number(it?.rating ?? 5))))}
                onChange={(e) => setItem(idx, { rating: Number(e.target.value) })}
                className="h-12 rounded-xl border border-zinc-200 bg-white px-3 text-sm shadow-sm outline-none"
                aria-label={t("editor.testimonials.rating")}
              >
                {[1, 2, 3, 4, 5].map((n) => (
                  <option key={n} value={n}>
                    {"★".repeat(n)}
                  </option>
                ))}
              </select>
            </div>
            <textarea
              value={String(it?.quote || "")}
              onChange={(e) => setItem(idx, { quote: e.target.value })}
              rows={3}
              placeholder={t("editor.testimonials.placeholder.quote")}
              className="w-full resize-y rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 shadow-sm outline-none transition focus:border-zinc-300 focus:ring-2 focus:ring-zinc-900/10"
            />
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => removeItem(idx)}
                className="rounded-xl border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-50"
              >
                {t("editor.sections.delete")}
              </button>
            </div>
          </div>
        ))}
        {items.length === 0 ? (
          <div className="rounded-xl border border-dashed border-zinc-300 bg-zinc-50 px-3 py-4 text-center text-xs text-zinc-500">
            {t("editor.testimonials.empty")}
          </div>
        ) : null}
        <Button type="button" variant="secondary" onClick={addItem}>
          {t("editor.testimonials.add")}
        </Button>
      </div>
    </div>
  );
}

function SpacerBody({ row, onUpdate, t }) {
  const props = row?.props || {};
  const value = ["sm", "md", "lg", "xl"].includes(String(props.height))
    ? String(props.height)
    : "md";
  return (
    <div className="space-y-2">
      <div className="text-xs font-semibold text-zinc-500">{t("editor.label.height")}</div>
      <div className="grid grid-cols-4 gap-2">
        {[
          { id: "sm", label: t("editor.spacer.sm") },
          { id: "md", label: t("editor.spacer.md") },
          { id: "lg", label: t("editor.spacer.lg") },
          { id: "xl", label: t("editor.spacer.xl") },
        ].map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => onUpdate(row.id, { height: opt.id })}
            className={cn(
              "h-10 rounded-xl border px-3 text-sm font-semibold transition",
              value === opt.id
                ? "border-zinc-900 bg-zinc-900 text-white"
                : "border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50",
            )}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function HorizontalRailBody({ row, onUpdate }) {
  const props = row?.props || {};
  return (
    <div className="space-y-3">
      <FloatingInput
        id={`sec-${row.id}-title`}
        label="Rail title"
        value={String(props.title || "")}
        onChange={(e) => onUpdate(row.id, { title: e.target.value })}
      />
      <FloatingInput
        id={`sec-${row.id}-max`}
        label="Max items"
        type="number"
        value={String(props.maxItems ?? 8)}
        onChange={(e) => onUpdate(row.id, { maxItems: Math.max(1, Math.min(20, Number(e.target.value || 1))) })}
      />
    </div>
  );
}

function CategoryNavigatorBody({ row, onUpdate }) {
  const props = row?.props || {};
  const mode = String(props.mode || "tabs").toLowerCase();
  return (
    <div className="space-y-3">
      <div>
        <div className="mb-2 text-xs font-semibold text-zinc-500">Navigator mode</div>
        <select
          value={mode}
          onChange={(e) => onUpdate(row.id, { mode: e.target.value })}
          className="h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm shadow-sm outline-none"
        >
          <option value="tabs">Tabs</option>
          <option value="tabswithall">Tabs + All</option>
          <option value="allonly">All only</option>
          <option value="nested">Nested</option>
        </select>
      </div>
      <label className="flex items-center gap-3 text-sm text-zinc-700">
        <input
          type="checkbox"
          checked={Boolean(props.showAll ?? true)}
          onChange={(e) => onUpdate(row.id, { showAll: e.target.checked })}
        />
        Show all tab
      </label>
    </div>
  );
}

function BottomDockBody({ row, onUpdate }) {
  const props = row?.props || {};
  const items = Array.isArray(props.items) ? props.items : [];
  const safeItems = (items.length ? items : [
    { id: "home", label: "Home", target: "hero", enabled: true },
    { id: "popular", label: "Popular", target: "featureditems", enabled: true },
    { id: "menu", label: "Menu", target: "categories", enabled: true },
    { id: "more", label: "More", target: "footer", enabled: true },
  ]).slice(0, 6);

  const setItem = (idx, patch) => {
    const next = safeItems.map((it, i) => (i === idx ? { ...(it || {}), ...patch } : it));
    onUpdate(row.id, { items: next });
  };

  return (
    <div className="space-y-3">
      <label className="flex items-center gap-3 text-sm text-zinc-700">
        <input
          type="checkbox"
          checked={Boolean(props.enabled ?? true)}
          onChange={(e) => onUpdate(row.id, { enabled: e.target.checked })}
        />
        Enable bottom nav
      </label>
      <div>
        <div className="mb-2 text-xs font-semibold text-zinc-500">Nav style</div>
        <select
          value={String(props.style || "floating")}
          onChange={(e) => onUpdate(row.id, { style: e.target.value })}
          className="h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm shadow-sm outline-none"
        >
          <option value="floating">Floating</option>
          <option value="docked">Docked</option>
          <option value="minimal">Minimal</option>
        </select>
      </div>

      <div className="space-y-2">
        <div className="text-xs font-semibold text-zinc-500">Nav items</div>
        {safeItems.map((item, idx) => (
          <div key={`${row.id}-dock-item-${idx}`} className="space-y-2 rounded-xl border border-zinc-200/70 bg-white p-3">
            <div className="grid gap-2 sm:grid-cols-3">
              <FloatingInput
                id={`sec-${row.id}-dock-label-${idx}`}
                label="Label"
                value={String(item?.label || "")}
                onChange={(e) => setItem(idx, { label: e.target.value })}
              />
              <FloatingInput
                id={`sec-${row.id}-dock-target-${idx}`}
                label="Target section type"
                value={String(item?.target || "")}
                onChange={(e) => setItem(idx, { target: e.target.value })}
              />
              <FloatingInput
                id={`sec-${row.id}-dock-id-${idx}`}
                label="Item id"
                value={String(item?.id || "")}
                onChange={(e) => setItem(idx, { id: e.target.value })}
              />
            </div>
            <label className="flex items-center gap-2 text-xs text-zinc-600">
              <input
                type="checkbox"
                checked={Boolean(item?.enabled ?? true)}
                onChange={(e) => setItem(idx, { enabled: e.target.checked })}
              />
              Enabled
            </label>
          </div>
        ))}
      </div>
    </div>
  );
}

function HeroOrCategoriesOrFooterBody({ t }) {
  return (
    <div className="rounded-xl border border-dashed border-zinc-300 bg-zinc-50 px-3 py-4 text-center text-xs text-zinc-500">
      {t("editor.sections.lockedDesc")}
    </div>
  );
}

/* ----------------------------------------------------------------------- */
/* Inline rename                                                           */
/* ----------------------------------------------------------------------- */

function InlineRename({ value, fallback, onCommit, ariaLabel }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const ref = useRef(null);

  useEffect(() => {
    if (editing) ref.current?.focus();
  }, [editing]);

  function startEditing() {
    setDraft(String(value || ""));
    setEditing(true);
  }

  function finish(commit) {
    setEditing(false);
    if (commit) onCommit?.(draft.trim());
  }

  if (editing) {
    return (
      <input
        ref={ref}
        value={draft}
        aria-label={ariaLabel}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={() => finish(true)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            finish(true);
          } else if (e.key === "Escape") {
            e.preventDefault();
            finish(false);
          }
        }}
        className="min-w-0 flex-1 rounded-md border border-zinc-300 bg-white px-2 py-0.5 text-sm font-semibold text-zinc-900 outline-none focus:ring-2 focus:ring-zinc-900/10"
      />
    );
  }
  const display = String(value || "").trim() || fallback;
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        startEditing();
      }}
      className="min-w-0 flex-1 truncate rounded-md px-1 py-0.5 text-left text-sm font-semibold text-zinc-900 hover:bg-zinc-100"
      title={ariaLabel}
    >
      {display}
    </button>
  );
}

/* ----------------------------------------------------------------------- */
/* MoreMenu                                                                */
/* ----------------------------------------------------------------------- */

function MoreMenu({ items, label }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onDoc = (e) => {
      if (!ref.current) return;
      if (!ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setOpen((o) => !o);
        }}
        className="grid h-8 w-8 place-items-center rounded-lg border border-transparent text-zinc-500 transition hover:border-zinc-200 hover:bg-zinc-50 hover:text-zinc-900"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden>
          <circle cx="5" cy="12" r="1.7" />
          <circle cx="12" cy="12" r="1.7" />
          <circle cx="19" cy="12" r="1.7" />
        </svg>
      </button>
      {open ? (
        <div
          role="menu"
          className="absolute right-0 z-30 mt-1 w-44 overflow-hidden rounded-xl border border-zinc-200 bg-white py-1 shadow-card"
        >
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              role="menuitem"
              disabled={item.disabled}
              onClick={(e) => {
                e.stopPropagation();
                if (item.disabled) return;
                setOpen(false);
                item.onClick?.();
              }}
              className={cn(
                "flex w-full items-center gap-2 px-3 py-2 text-left text-sm transition",
                item.disabled
                  ? "cursor-not-allowed text-zinc-400"
                  : item.danger
                    ? "text-red-700 hover:bg-red-50"
                    : "text-zinc-800 hover:bg-zinc-50",
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

/* ----------------------------------------------------------------------- */
/* SectionRow                                                              */
/* ----------------------------------------------------------------------- */

function SectionRow({
  row,
  index,
  total,
  expanded,
  onExpand,
  onCollapse,
  builderApi,
  templateEntry,
  draft,
  onPatch,
  items,
  t,
  menuId,
}) {
  const id = String(row.id);
  const sortableApi = useSortable({ id });
  const dragEnabled = true;
  const style = {
    transform: CSS.Transform.toString(sortableApi.transform),
    transition: sortableApi.transition,
    opacity: sortableApi.isDragging ? 0.6 : 1,
  };

  const enabled = row.enabled !== false;
  const removable = canRemoveSection(row, draft.sections || []);
  const entry = getSectionTypeEntry(row.type);
  const allowMultiple = entry?.allowMultiple !== false;
  const fallback = readableTypeLabel(row.type, t);
  const typeLabel = readableTypeLabel(row.type, t);
  const sectionType = String(row.type || "").toLowerCase();

  const tplFields = useMemo(() => {
    if (!templateEntry || !Array.isArray(templateEntry.editableFields)) return [];
    return templateEntry.editableFields.filter((f) => {
      const sec = String(f?.section || "").toLowerCase();
      if (!sec) return false;
      return sec === sectionType;
    });
  }, [templateEntry, sectionType]);

  return (
    <div
      ref={dragEnabled ? sortableApi.setNodeRef : undefined}
      style={style}
      className={cn(
        "rounded-xl border bg-white transition-colors",
        expanded ? "border-zinc-900/30 shadow-card" : "border-zinc-200/70",
        !enabled && "opacity-70",
      )}
    >
      {/* Header */}
      <div
        className={cn(
          "flex items-center gap-2 px-2 py-2",
          expanded ? "border-b border-zinc-200/70" : "",
        )}
      >
        <button
          type="button"
          {...(dragEnabled ? sortableApi.attributes : null)}
          {...(dragEnabled ? sortableApi.listeners : null)}
          className="cursor-grab touch-manipulation rounded-md p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 active:cursor-grabbing"
          aria-label={t("editor.sections.drag")}
          title={t("editor.sections.drag")}
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden>
            <circle cx="9" cy="6" r="1.5" />
            <circle cx="15" cy="6" r="1.5" />
            <circle cx="9" cy="12" r="1.5" />
            <circle cx="15" cy="12" r="1.5" />
            <circle cx="9" cy="18" r="1.5" />
            <circle cx="15" cy="18" r="1.5" />
          </svg>
        </button>

        <div className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-zinc-100 text-zinc-700">
          <SectionIcon name={entry?.icon || "grid"} className="h-4 w-4" />
        </div>

        <InlineRename
          value={row.label || ""}
          fallback={rowDisplayName(row, t)}
          onCommit={(next) => builderApi.renameSection?.(row.id, next)}
          ariaLabel={t("editor.sections.rename")}
        />

        <span className="hidden shrink-0 rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-zinc-500 sm:inline">
          {typeLabel}
        </span>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            builderApi.toggleSection?.(row.id, !enabled);
          }}
          className={cn(
            "grid h-8 w-8 place-items-center rounded-lg transition",
            enabled
              ? "text-zinc-700 hover:bg-zinc-100"
              : "text-zinc-400 hover:bg-zinc-100",
          )}
          aria-label={enabled ? t("editor.sections.hide") : t("editor.sections.show")}
          title={enabled ? t("editor.sections.hide") : t("editor.sections.show")}
        >
          {enabled ? (
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M3 3l18 18" />
              <path d="M10.6 6.1A9.7 9.7 0 0 1 12 6c6.5 0 10 6 10 6a16.5 16.5 0 0 1-3.1 4" />
              <path d="M6.6 6.6A16.5 16.5 0 0 0 2 12s3.5 7 10 7c1.6 0 3-.3 4.3-.9" />
              <path d="M9.5 9.5A3 3 0 0 0 14.5 14.5" />
            </svg>
          )}
        </button>

        <MoreMenu
          label={t("editor.sections.more")}
          items={[
            {
              id: "duplicate",
              label: t("editor.sections.duplicate"),
              disabled: !allowMultiple,
              onClick: () => builderApi.duplicateSection?.(row.id),
            },
            {
              id: "moveUp",
              label: t("editor.sections.moveUp"),
              disabled: index === 0,
              onClick: () => builderApi.moveSection?.(row.id, "up"),
            },
            {
              id: "moveDown",
              label: t("editor.sections.moveDown"),
              disabled: index >= total - 1,
              onClick: () => builderApi.moveSection?.(row.id, "down"),
            },
            {
              id: "delete",
              label: t("editor.sections.delete"),
              disabled: !removable,
              danger: true,
              onClick: () => builderApi.removeSection?.(row.id),
            },
          ]}
        />

        <button
          type="button"
          onClick={() => (expanded ? onCollapse() : onExpand())}
          className="grid h-8 w-8 place-items-center rounded-lg text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900"
          aria-label={expanded ? t("editor.sections.collapse") : t("editor.sections.expand")}
          title={expanded ? t("editor.sections.collapse") : t("editor.sections.expand")}
        >
          <svg
            viewBox="0 0 24 24"
            className={cn("h-4 w-4 transition-transform", expanded && "rotate-180")}
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        </button>
      </div>

      {/* Body */}
      {expanded ? (
        <div className="space-y-3 p-3">
          {sectionType === "banner" ? (
            <BannerBody row={row} onUpdate={builderApi.updateSectionProps} t={t} />
          ) : sectionType === "featureditems" ? (
            <FeaturedBody
              row={row}
              onUpdate={builderApi.updateSectionProps}
              items={items}
              t={t}
            />
          ) : sectionType === "gallery" ? (
            <GalleryBody row={row} onUpdate={builderApi.updateSectionProps} t={t} />
          ) : sectionType === "testimonials" ? (
            <TestimonialsBody row={row} onUpdate={builderApi.updateSectionProps} t={t} />
          ) : sectionType === "spacer" ? (
            <SpacerBody row={row} onUpdate={builderApi.updateSectionProps} t={t} />
          ) : sectionType === "horizontalrail" ? (
            <HorizontalRailBody row={row} onUpdate={builderApi.updateSectionProps} />
          ) : sectionType === "categorynavigator" ? (
            <CategoryNavigatorBody row={row} onUpdate={builderApi.updateSectionProps} />
          ) : sectionType === "bottomdock" ? (
            <BottomDockBody row={row} onUpdate={builderApi.updateSectionProps} />
          ) : (
            <HeroOrCategoriesOrFooterBody t={t} />
          )}

          {tplFields.length > 0 ? (
            <DynamicInspector
              fields={tplFields}
              draft={draft}
              onPatch={onPatch}
              title={t("editor.inspector.tplFields")}
              emptyHint={t("editor.noProps")}
              menuId={menuId}
            />
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

/* ----------------------------------------------------------------------- */
/* Panel                                                                   */
/* ----------------------------------------------------------------------- */

/**
 * Elementor-style sections panel.
 *
 * @param {Object} props
 * @param {Object} props.draft           Editor draft settings (Zustand snapshot)
 * @param {Function} props.onPatch       patchDraft(updater) — for template-level fields
 * @param {Object} props.builderApi      Bound store actions (add/move/.../updateSectionProps/...)
 * @param {string} props.template        current template id
 * @param {Array}  props.items           [{id,name,category}] for featured picker
 * @param {Function} props.onAddRequest  () => void — opens add drawer (prepend)
 * @param {Function} props.t             i18n
 */
export default function SectionsPanel({
  draft,
  onPatch,
  builderApi,
  template,
  items,
  onAddRequest,
  t,
  menuId,
}) {
  const sections = Array.isArray(draft?.sections) ? draft.sections : [];
  const ids = sections.map((s) => String(s.id));
  const [expandedIdRaw, setExpandedId] = useState("");
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));
  const templateEntry = useMemo(() => getTemplateEntry(template), [template]);

  // If the expanded row was removed, treat as collapsed without an effect.
  const expandedId = expandedIdRaw && ids.includes(expandedIdRaw) ? expandedIdRaw : "";

  // Fields with no section key → shown as a top-level block (e.g. marketplace-modern)
  const tplGlobalFields = useMemo(() => {
    if (!templateEntry || !Array.isArray(templateEntry.editableFields)) return [];
    return templateEntry.editableFields.filter((f) => !f.section);
  }, [templateEntry]);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div>
          <div className="text-sm font-semibold text-zinc-900">
            {t("editor.sections.title")}
          </div>
          <div className="text-xs text-zinc-500">{t("editor.sections.sub2")}</div>
        </div>
        <Button type="button" onClick={onAddRequest}>
          {t("editor.sections.add")}
        </Button>
      </div>

      {sections.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-300 bg-white px-4 py-8 text-center">
          <div className="text-sm font-semibold text-zinc-900">
            {t("editor.sections.empty")}
          </div>
          <div className="mt-1 text-xs text-zinc-500">{t("editor.sections.emptySub")}</div>
          <div className="mt-3">
            <Button type="button" onClick={onAddRequest}>
              {t("editor.sections.add")}
            </Button>
          </div>
        </div>
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          modifiers={[restrictToVerticalAxis, restrictToParentElement]}
          onDragEnd={(e) => {
            const { active, over } = e;
            if (!active?.id || !over?.id || active.id === over.id) return;
            const oldIndex = ids.indexOf(String(active.id));
            const newIndex = ids.indexOf(String(over.id));
            if (oldIndex < 0 || newIndex < 0) return;
            builderApi.reorderSections?.(arrayMove(ids, oldIndex, newIndex));
          }}
        >
          <SortableContext items={ids} strategy={verticalListSortingStrategy}>
            <div className="space-y-2">
              {sections.map((row, idx) => (
                <SectionRow
                  key={String(row.id)}
                  row={row}
                  index={idx}
                  total={sections.length}
                  expanded={String(expandedId) === String(row.id)}
                  onExpand={() => setExpandedId(String(row.id))}
                  onCollapse={() => setExpandedId("")}
                  builderApi={builderApi}
                  templateEntry={templateEntry}
                  draft={draft}
                  onPatch={onPatch}
                  items={items}
                  t={t}
                  menuId={menuId}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      )}

      {/* Global template settings (fields with no section, e.g. marketplace-modern banner/location) */}
      {tplGlobalFields.length > 0 && (
        <DynamicInspector
          fields={tplGlobalFields}
          draft={draft}
          onPatch={onPatch}
          title="Template Settings"
          emptyHint=""
          menuId={menuId}
        />
      )}
    </div>
  );
}
