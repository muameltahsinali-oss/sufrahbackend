"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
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
          "h-9 w-full rounded-xl border border-black/10 bg-white px-3 py-1.5 text-sm text-ink shadow-sm outline-none transition focus:border-silver focus:ring-2 focus:ring-ink/10",
          className
        )}
      />
    );
  }

  return (
    <div
      onClick={() => setEditing(true)}
      className={cn(
        "cursor-text truncate rounded-xl border border-transparent px-3 py-2 font-medium transition hover:bg-mist hover:text-ink",
        className
      )}
    >
      {format ? format(value) : value}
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
            <h1 className="truncate text-xl font-semibold tracking-tight text-zinc-900">
              {t("dash.sidebar.items.prices") || "الأسعار والتعديل السريع"}
            </h1>
            <p className="mt-1 text-sm text-zinc-600">
              قم بتعديل بيانات الأصناف بشكل سريع ومباشر.
            </p>
          </div>
        ) : null}
      </div>

      <div className="overflow-hidden rounded-2xl border border-black/10 bg-white shadow-soft">
        <div className="overflow-x-auto">
          <table className="w-full text-start text-sm text-ink">
            <thead className="border-b border-black/5 bg-mist/40 text-xs text-ash">
              <tr>
                <th className="px-4 py-3 font-semibold">{t("common.name")}</th>
                <th className="px-4 py-3 font-semibold">التصنيف</th>
                <th className="px-4 py-3 font-semibold">{t("items.priceLabel") || "السعر"}</th>
                <th className="px-4 py-3 text-center font-semibold w-28">التوفر</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5">
              {items.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-sm text-ash">
                    {t("items.emptyLabel") || "لا توجد أصناف."}
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item.id} className="transition-colors hover:bg-mist/30 group">
                    <td className="px-4 py-2 w-[40%]">
                      <EditableCell
                        value={item.name}
                        onSave={(val) => handleUpdateName(item, val)}
                        className="text-ink group-hover:bg-white/60"
                      />
                    </td>
                    <td className="px-4 py-2 w-[30%]">
                      <select
                        value={item.categoryId || ""}
                        onChange={(e) => handleCategoryChange(item, e.target.value)}
                        className="h-9 w-full appearance-none rounded-xl border border-transparent bg-transparent px-3 py-1.5 text-sm font-medium text-ink outline-none transition hover:bg-mist hover:text-ink focus:border-silver focus:bg-white focus:shadow-sm focus:ring-2 focus:ring-ink/10 group-hover:bg-white/60"
                      >
                        <option value="" disabled>اختر التصنيف</option>
                        {categories.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-2 w-[15%]">
                      <EditableCell
                        type="number"
                        value={item.price}
                        onSave={(val) => handleUpdatePrice(item, val)}
                        format={(val) => formatPrice(val)}
                        className="text-ink group-hover:bg-white/60"
                      />
                    </td>
                    <td className="px-4 py-2 w-28 text-center">
                      <div className="flex justify-center">
                        <Switch
                          checked={item.available}
                          onChange={() => toggleAvailability(item)}
                          label={t("items.toggleForName", { name: item.name })}
                        />
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
