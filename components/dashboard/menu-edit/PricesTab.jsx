"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useMenuStore } from "../../../store/menuStore";
import { useMenuContext } from "../../../store/menuContext";
import { Switch } from "../../../components/ui/Switch";
import { cn } from "../../../components/ui/cn";
import { useToastStore } from "../../../components/ui/toastStore";
import { useI18n } from "../../../lib/i18n/useI18n";
import { formatMenuCurrency } from "../../../lib/currencyFormat";
import { normalizeMenuSettings } from "../../../lib/menuSettings";

function EditableCell({ value, onSave, type = "text", className, format }) {
  const [editing, setEditing] = useState(false);
  const [localValue, setLocalValue] = useState(value);

  useEffect(() => {
    setLocalValue(value);
  }, [value]);

  const handleBlur = () => {
    setEditing(false);
    if (String(localValue) !== String(value)) {
      onSave(localValue);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      e.target.blur();
    }
    if (e.key === "Escape") {
      setLocalValue(value);
      setEditing(false);
    }
  };

  if (editing) {
    return (
      <input
        autoFocus
        type={type}
        value={localValue}
        onChange={(e) => setLocalValue(e.target.value)}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        className={cn(
          "h-10 w-full rounded-xl border border-black/10 bg-white px-3 py-2 text-sm text-ink shadow-sm outline-none transition focus:border-silver focus:ring-2 focus:ring-ink/10",
          className
        )}
      />
    );
  }

  return (
    <div
      onClick={() => setEditing(true)}
      className={cn(
        "group/cell relative cursor-text truncate rounded-xl border border-transparent px-3 py-2 transition hover:bg-mist hover:text-ink",
        className
      )}
    >
      {format ? format(value) : value}
      <div className="absolute inset-y-0 end-2 hidden items-center text-ash opacity-50 transition group-hover/cell:flex">
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" aria-hidden="true">
          <path d="M16.474 5.408l2.118 2.117m-.756-3.982L12.109 9.27a2.118 2.118 0 0 0-.58 1.082L11 13l2.648-.529a2.119 2.119 0 0 0 1.082-.579l5.727-5.727a1.498 1.498 0 0 0-2.121-2.121z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    </div>
  );
}

export default function PricesTab({ embedded = false }) {
  const router = useRouter();
  const { t, locale } = useI18n();
  const pushToast = useToastStore((s) => s.push);
  
  const hydrated = useMenuContext((s) => s.hydrated);
  const activeMenu = useMenuContext((s) => s.activeMenu);
  
  const ensureLoaded = useMenuStore((s) => s.ensureLoaded);
  const categories = useMenuStore((s) => s.categories);
  const items = useMenuStore((s) => s.items);
  const editItemInStore = useMenuStore((s) => s.editItem);
  const toggleItemAvailability = useMenuStore((s) => s.toggleItemAvailability);

  useEffect(() => {
    ensureLoaded();
  }, [ensureLoaded]);

  useEffect(() => {
    if (hydrated && !activeMenu) router.replace("/dashboard");
  }, [hydrated, activeMenu, router]);

  const currency = useMemo(
    () =>
      normalizeMenuSettings(
        activeMenu?.settings && typeof activeMenu.settings === "object" ? activeMenu.settings : {},
      ).currency,
    [activeMenu?.settings],
  );

  const formatPrice = useCallback(
    (value) => formatMenuCurrency(value, currency, locale === "ar" ? "ar" : "en"),
    [currency, locale],
  );

  const handleUpdateName = async (item, newName) => {
    const trimmed = String(newName).trim();
    if (!trimmed || trimmed === item.name) return;
    try {
      await editItemInStore(item.id, { ...item, name: trimmed });
      pushToast({ title: t("items.toast.saved"), message: t("items.toast.updated"), variant: "success" });
    } catch (err) {
      pushToast({ title: t("dash.home.tryAgain"), message: err.message, variant: "danger" });
    }
  };

  const handleUpdatePrice = async (item, newPrice) => {
    const numeric = Number(newPrice);
    if (!Number.isFinite(numeric) || numeric < 0 || numeric === item.price) return;
    try {
      await editItemInStore(item.id, { ...item, price: numeric });
      pushToast({ title: t("items.toast.saved"), message: t("items.toast.updated"), variant: "success" });
    } catch (err) {
      pushToast({ title: t("dash.home.tryAgain"), message: err.message, variant: "danger" });
    }
  };

  const handleCategoryChange = async (item, newCategoryId) => {
    if (Number(newCategoryId) === Number(item.categoryId)) return;
    try {
      await editItemInStore(item.id, { ...item, categoryId: Number(newCategoryId) });
      pushToast({ title: t("items.toast.saved"), message: t("items.toast.updated"), variant: "success" });
    } catch (err) {
      pushToast({ title: t("dash.home.tryAgain"), message: err.message, variant: "danger" });
    }
  };

  const toggleAvailability = (item) => {
    toggleItemAvailability(item.id);
    pushToast({
      title: item.available ? t("items.toast.unavailable") : t("items.toast.available"),
      message: item.name,
      variant: "default",
      timeoutMs: 1400,
    });
  };

  if (!hydrated || !activeMenu) return null;

  return (
    <div className="space-y-6 [color-scheme:light]">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        {!embedded ? (
          <div className="min-w-0">
            <h1 className="truncate text-xl font-semibold tracking-tight text-brand">
              تعديل سريع
            </h1>
            <p className="mt-1 text-sm text-ash">
              قم بتعديل بيانات الأصناف بشكل سريع ومباشر.
            </p>
          </div>
        ) : null}
      </div>

      <div className="space-y-3 pb-8">
        {items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-black/10 bg-white px-4 py-8 text-center text-sm text-ash">
            {t("items.emptyLabel") || "لا توجد أصناف."}
          </div>
        ) : (
          items.map((item) => (
            <div
              key={item.id}
              className="group flex flex-col gap-3 rounded-2xl border border-black/10 bg-white p-4 shadow-soft transition hover:border-black/20 hover:shadow-md sm:flex-row sm:items-center sm:justify-between sm:gap-4"
            >
              {/* Name */}
              <div className="min-w-0 flex-[2]">
                <div className="mb-1 px-1 text-[11px] font-semibold uppercase tracking-wide text-ash">
                  {t("common.name") || "الاسم"}
                </div>
                <EditableCell
                  value={item.name}
                  onSave={(val) => handleUpdateName(item, val)}
                  className="w-full text-base font-semibold text-ink group-hover:bg-mist/30"
                />
              </div>

              {/* Category */}
              <div className="min-w-0 flex-[1.5]">
                <div className="mb-1 px-1 text-[11px] font-semibold uppercase tracking-wide text-ash">
                  التصنيف
                </div>
                <select
                  value={item.categoryId || ""}
                  onChange={(e) => handleCategoryChange(item, e.target.value)}
                  className="h-10 w-full appearance-none rounded-xl border border-transparent bg-transparent px-3 py-2 text-sm font-medium text-ink outline-none transition hover:bg-mist hover:text-ink focus:border-silver focus:bg-white focus:shadow-sm focus:ring-2 focus:ring-ink/10 group-hover:bg-mist/30"
                >
                  <option value="" disabled>اختر التصنيف</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Price */}
              <div className="min-w-0 flex-[1]">
                <div className="mb-1 px-1 text-[11px] font-semibold uppercase tracking-wide text-ash">
                  السعر
                </div>
                <EditableCell
                  type="number"
                  value={item.price}
                  onSave={(val) => handleUpdatePrice(item, val)}
                  format={(val) => formatPrice(val)}
                  className="w-full text-base font-semibold text-brand group-hover:bg-brand/5"
                />
              </div>

              {/* Actions & Availability */}
              <div className="flex shrink-0 flex-col gap-3 sm:items-end sm:flex-row sm:items-center">
                <div className="flex flex-col sm:items-end">
                  <div className="mb-2 px-1 text-[11px] font-semibold uppercase tracking-wide text-ash sm:mb-1">
                    التوفر
                  </div>
                  <div className="px-1 py-1">
                    <Switch
                      checked={item.available}
                      onChange={() => toggleAvailability(item)}
                      label={t("items.toggleForName", { name: item.name })}
                    />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const next = new URLSearchParams(window.location.search);
                    next.set("editItem", item.id);
                    router.push(`?${next.toString()}`, { scroll: false });
                  }}
                  className="mt-2 inline-flex h-9 items-center justify-center rounded-xl bg-brand/10 px-3 text-xs font-semibold text-brand transition hover:bg-brand/20 sm:mt-0"
                >
                  تعديل تفصيلي
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
