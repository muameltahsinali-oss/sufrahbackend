"use client";

import { useState } from "react";
import { Modal } from "../ui/Modal";
import { Button } from "../ui/Button";
import { cn } from "../ui/cn";
import { isSmartPlaceholderImagesEnabled } from "../../lib/ai/placeholderImages.shared";

function cleanText(value) {
  return String(value || "").trim();
}

function normalizePriceInput(value) {
  const cleaned = String(value || "").replace(/[^\d.]/g, "");
  const parts = cleaned.split(".");
  if (parts.length <= 1) return cleaned;
  return `${parts[0]}.${parts.slice(1).join("")}`;
}

function summarizeVariants(optionGroups) {
  const groups = Array.isArray(optionGroups) ? optionGroups : [];
  return groups
    .map((group) => {
      const options = Array.isArray(group?.options) ? group.options : [];
      const labels = options.map((option) => cleanText(option?.name)).filter(Boolean);
      if (!labels.length) return "";
      const groupName = cleanText(group?.name);
      return groupName ? `${groupName}: ${labels.join("، ")}` : labels.join("، ");
    })
    .filter(Boolean)
    .join(" • ");
}

function createDraft(catalog) {
  const categories = Array.isArray(catalog?.categories)
    ? catalog.categories.map((category) => ({
        name: cleanText(category?.name),
        items: Array.isArray(category?.items)
          ? category.items.map((item) => ({
              name: cleanText(item?.name),
              price: String(Number(item?.price) || 0),
              estimated: Boolean(item?.estimated),
              optionGroups: Array.isArray(item?.optionGroups) ? item.optionGroups : [],
              variantsSummary: summarizeVariants(item?.optionGroups),
            }))
          : [],
      }))
    : [];
  return {
    menuNameSuggestion: cleanText(catalog?.menuNameSuggestion),
    categories,
    identity: catalog?.identity && typeof catalog.identity === "object" ? { ...catalog.identity } : {},
    estimatedCount: Number(catalog?.estimatedCount) || 0,
  };
}

export default function AiCatalogReviewModal({
  open,
  busy = false,
  title,
  description,
  catalog,
  copy,
  onClose,
  onConfirm,
}) {
  const smartPlaceholdersEnabled = isSmartPlaceholderImagesEnabled();
  const [draft, setDraft] = useState(() => createDraft(catalog));
  const [applyIdentity, setApplyIdentity] = useState(true);
  const [attachPlaceholderImages, setAttachPlaceholderImages] = useState(smartPlaceholdersEnabled);
  const identity = draft?.identity && typeof draft.identity === "object" ? draft.identity : {};
  const identitySummary = [];
  if (identity.primaryColor) identitySummary.push(`${copy.primaryColor}: ${identity.primaryColor}`);
  if (identity.secondaryColor) identitySummary.push(`${copy.secondaryColor}: ${identity.secondaryColor}`);
  if (identity.accentColor) identitySummary.push(`${copy.accentColor}: ${identity.accentColor}`);
  if (identity.fontFamily) identitySummary.push(`${copy.fontFamily}: ${identity.fontFamily}`);

  function updateCategoryName(index, value) {
    setDraft((prev) => {
      const categories = [...prev.categories];
      categories[index] = { ...categories[index], name: value };
      return { ...prev, categories };
    });
  }

  function removeCategory(index) {
    setDraft((prev) => ({
      ...prev,
      categories: prev.categories.filter((_, i) => i !== index),
    }));
  }

  function updateItem(indexCategory, indexItem, patch) {
    setDraft((prev) => {
      const categories = [...prev.categories];
      const category = categories[indexCategory];
      if (!category) return prev;
      const items = [...category.items];
      items[indexItem] = { ...items[indexItem], ...patch };
      categories[indexCategory] = { ...category, items };
      return { ...prev, categories };
    });
  }

  function removeItem(indexCategory, indexItem) {
    setDraft((prev) => {
      const categories = [...prev.categories];
      const category = categories[indexCategory];
      if (!category) return prev;
      categories[indexCategory] = {
        ...category,
        items: category.items.filter((_, i) => i !== indexItem),
      };
      return { ...prev, categories };
    });
  }

  async function submitReview() {
    if (busy) return;
    const categories = draft.categories
      .map((category) => ({
        name: cleanText(category?.name),
        items: (Array.isArray(category?.items) ? category.items : [])
          .map((item) => ({
            name: cleanText(item?.name),
            price: Number(item?.price),
            estimated: Boolean(item?.estimated),
            optionGroups: Array.isArray(item?.optionGroups) ? item.optionGroups : [],
          }))
          .filter((item) => item.name && Number.isFinite(item.price) && item.price >= 0),
      }))
      .filter((category) => category.name && category.items.length > 0);
    await onConfirm?.({
      menuNameSuggestion: cleanText(draft.menuNameSuggestion),
      categories,
      estimatedCount: Number(draft.estimatedCount) || 0,
      identity: draft.identity,
      applyIdentity,
      attachPlaceholderImages,
    });
  }

  const hasRows = draft.categories.some((category) => category.items.length > 0);

  return (
    <Modal open={open} title={title} description={description} onClose={onClose} className="max-w-[min(920px,calc(100%-1rem))]">
      <div className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
            {copy.menuName}
            <input
              type="text"
              value={draft.menuNameSuggestion}
              onChange={(event) =>
                setDraft((prev) => ({
                  ...prev,
                  menuNameSuggestion: event.target.value,
                }))}
              className="mt-1.5 h-11 w-full rounded-xl border border-zinc-200 px-3 text-sm text-zinc-900 outline-none transition focus:border-zinc-400 focus:ring-2 focus:ring-zinc-900/10"
              disabled={busy}
            />
          </label>
          <label className="flex items-center gap-2 rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-3 text-sm text-zinc-700">
            <input
              type="checkbox"
              checked={applyIdentity}
              onChange={(event) => setApplyIdentity(event.target.checked)}
              disabled={busy || identitySummary.length === 0}
            />
            <span>{copy.applyIdentity}</span>
          </label>
        </div>

        {smartPlaceholdersEnabled ? (
          <label className="flex items-center gap-2 rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-3 text-sm text-zinc-700">
            <input
              type="checkbox"
              checked={attachPlaceholderImages}
              onChange={(event) => setAttachPlaceholderImages(event.target.checked)}
              disabled={busy}
            />
            <span>{copy.attachPlaceholderImages}</span>
          </label>
        ) : null}

        {identitySummary.length > 0 ? (
          <div className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs text-zinc-600">
            {identitySummary.join(" • ")}
          </div>
        ) : null}

        <div className="max-h-[52vh] space-y-3 overflow-y-auto pe-1">
          {draft.categories.map((category, categoryIndex) => (
            <div key={`${category.name}-${categoryIndex}`} className="rounded-2xl border border-zinc-200/80 bg-white p-3">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <input
                  type="text"
                  value={category.name}
                  onChange={(event) => updateCategoryName(categoryIndex, event.target.value)}
                  className="h-10 min-w-[220px] flex-1 rounded-xl border border-zinc-200 px-3 text-sm text-zinc-900 outline-none transition focus:border-zinc-400 focus:ring-2 focus:ring-zinc-900/10"
                  disabled={busy}
                />
                <Button type="button" variant="ghost" size="sm" onClick={() => removeCategory(categoryIndex)} disabled={busy}>
                  {copy.removeCategory}
                </Button>
              </div>

              <div className="space-y-2">
                {category.items.map((item, itemIndex) => (
                  <div
                    key={`${item.name}-${itemIndex}`}
                    className={cn(
                      "grid gap-2 rounded-xl border border-zinc-100 bg-zinc-50 p-2.5 sm:grid-cols-[1fr_140px_auto]",
                      item.estimated ? "border-amber-200 bg-amber-50/50" : "",
                    )}
                  >
                    <input
                      type="text"
                      value={item.name}
                      onChange={(event) => updateItem(categoryIndex, itemIndex, { name: event.target.value })}
                      className="h-10 rounded-lg border border-zinc-200 px-3 text-sm text-zinc-900 outline-none transition focus:border-zinc-400 focus:ring-2 focus:ring-zinc-900/10"
                      disabled={busy}
                    />
                    <input
                      type="text"
                      value={item.price}
                      onChange={(event) => updateItem(categoryIndex, itemIndex, { price: normalizePriceInput(event.target.value) })}
                      className="h-10 rounded-lg border border-zinc-200 px-3 text-sm text-zinc-900 outline-none transition focus:border-zinc-400 focus:ring-2 focus:ring-zinc-900/10"
                      inputMode="decimal"
                      disabled={busy}
                    />
                    <Button type="button" variant="ghost" size="sm" onClick={() => removeItem(categoryIndex, itemIndex)} disabled={busy}>
                      {copy.removeItem}
                    </Button>
                    {item.variantsSummary ? (
                      <div className="sm:col-span-3 rounded-lg border border-indigo-100 bg-indigo-50/60 px-3 py-2 text-xs text-indigo-800">
                        {item.variantsSummary}
                      </div>
                    ) : null}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap justify-between gap-2">
          <Button type="button" variant="ghost" onClick={onClose} disabled={busy}>
            {copy.cancel}
          </Button>
          <Button type="button" onClick={submitReview} loading={busy} disabled={busy || !hasRows}>
            {copy.confirm}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
