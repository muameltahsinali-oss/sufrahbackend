"use client";

import { useMemo, useState } from "react";
import { cn } from "../../components/ui/cn";
import EditableText from "../../components/menu/builder/EditableText";

function money(value) {
  const n = Number(value || 0);
  return new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(n);
}

function initials(name) {
  return String(name || "C").trim().charAt(0).toUpperCase();
}

function hasPreferenceCustomization(item) {
  const groups = Array.isArray(item?.option_groups) ? item.option_groups : [];
  return groups.some((group) => (group?.kind ?? "option") === "preference");
}

function Icon({ id, className = "h-5 w-5" }) {
  if (id === "home") {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
        <path d="M4 11.5L12 5l8 6.5v7a1 1 0 0 1-1 1h-4.5v-5h-5v5H5a1 1 0 0 1-1-1z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (id === "heart") {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
        <path d="M12 20s-7-4.6-7-10a4 4 0 0 1 7-2.3A4 4 0 0 1 19 10c0 5.4-7 10-7 10z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (id === "grid") {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
        <path d="M5 5h6v6H5zM13 5h6v6h-6zM5 13h6v6H5zM13 13h6v6h-6z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      </svg>
    );
  }
  if (id === "cart") {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
        <path d="M3 4h2l2.2 9.4a1 1 0 0 0 1 .8h8.7a1 1 0 0 0 1-.8L20 7H7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="10" cy="19" r="1.4" fill="currentColor" />
        <circle cx="17" cy="19" r="1.4" fill="currentColor" />
      </svg>
    );
  }
  return null;
}

export default function CoffeePremiumTemplate({ menu, categories, settings, runtime, builder }) {
  const builderEnabled = Boolean(builder?.enabled);
  const [activeTab, setActiveTab] = useState("home");
  const [selectedCategoryId, setSelectedCategoryId] = useState(() => String(categories?.[0]?.id || ""));
  const [detailItemId, setDetailItemId] = useState("");
  const [detailQty, setDetailQty] = useState(1);
  const [detailSelections, setDetailSelections] = useState({});

  const allItems = useMemo(() => {
    const out = [];
    for (const category of categories ?? []) {
      for (const item of category.items ?? []) {
        out.push({
          ...item,
          categoryName: category.name,
          optionGroups: Array.isArray(item.option_groups) ? item.option_groups : [],
        });
      }
    }
    return out;
  }, [categories]);

  const detailItem = useMemo(() => {
    if (!detailItemId) return null;
    return allItems.find((item) => String(item.id) === String(detailItemId)) || null;
  }, [allItems, detailItemId]);

  const selectedOptionIds = useMemo(() => {
    const ids = [];
    for (const arr of Object.values(detailSelections)) {
      ids.push(...arr);
    }
    return [...new Set(ids.map((id) => Number(id)).filter((id) => id > 0))];
  }, [detailSelections]);

  const selectedOptions = useMemo(() => {
    if (!detailItem) return [];
    return runtime?.resolveSelectedOptions?.(detailItem, selectedOptionIds) ?? [];
  }, [detailItem, runtime, selectedOptionIds]);

  function openItemDetails(item) {
    if (hasPreferenceCustomization(item)) {
      runtime?.openCustomize?.(String(item.id));
      return;
    }
    const groups = Array.isArray(item.option_groups) ? item.option_groups : [];
    const initial = {};
    for (const group of groups) {
      const min = Math.max(0, Number(group.min_select ?? 0), group.required ? 1 : 0);
      if (min > 0) {
        initial[group.id] = (group.options ?? []).slice(0, min).map((opt) => Number(opt.id));
      } else {
        initial[group.id] = [];
      }
    }
    setDetailSelections(initial);
    setDetailQty(1);
    setDetailItemId(String(item.id));
  }

  function closeItemDetails() {
    setDetailItemId("");
    setDetailQty(1);
    setDetailSelections({});
  }

  const heroTitle = String(settings?.coffeePremiumHeroTitle || "بيت القهوة المختصة");
  const heroSubtitle = String(settings?.coffeePremiumHeroSubtitle || "تحميصات مميزة، مشروبات خاصة، وحلويات يومية.");
  const accent = "var(--safrah-primary)";
  const selectedCategory = categories?.find((cat) => String(cat.id) === String(selectedCategoryId)) || categories?.[0];
  const categoryItems = selectedCategory?.items ?? [];

  const detailBasePrice = Number(detailItem?.price || 0);
  const detailOptionsPrice = selectedOptions.reduce((sum, opt) => sum + Number(opt.price_delta || 0), 0);
  const detailFinalPrice = detailBasePrice + detailOptionsPrice;

  function isGroupSelectionValid(group) {
    const selectedCount = (detailSelections[group.id] ?? []).length;
    const min = Math.max(0, Number(group.min_select ?? 0), group.required ? 1 : 0);
    const max = Math.max(1, Number(group.max_select ?? 1));
    return selectedCount >= min && selectedCount <= max;
  }

  const canAddDetail = detailItem
    ? (detailItem.optionGroups ?? []).every((group) => isGroupSelectionValid(group))
    : false;

  function toggleOption(group, option) {
    const gid = String(group.id);
    const oid = Number(option.id);
    const max = Math.max(1, Number(group.max_select ?? 1));
    const multi = max > 1;
    setDetailSelections((prev) => {
      const next = { ...prev };
      const current = new Set(next[gid] ?? []);
      if (current.has(oid)) {
        current.delete(oid);
      } else {
        if (!multi) {
          current.clear();
        }
        current.add(oid);
        if (multi && current.size > max) {
          const ordered = Array.from(current);
          while (ordered.length > max) ordered.shift();
          next[gid] = ordered;
          return next;
        }
      }
      next[gid] = Array.from(current);
      return next;
    });
  }

  function addDetailToCart(openCheckout = false) {
    if (!detailItem || !canAddDetail) return;
    for (let i = 0; i < detailQty; i += 1) {
      runtime?.addToCart?.(String(detailItem.id), { optionIds: selectedOptionIds });
    }
    if (openCheckout) {
      runtime?.setCheckoutOpen?.(true);
    }
  }

  return (
    <div className={cn("relative min-h-screen bg-[#1A120B] text-[#111827]", builderEnabled ? "pb-6" : "pb-28")}>
      {!detailItem ? (
        <>
          <header className="relative overflow-hidden rounded-b-[2.2rem] bg-gradient-to-br from-[#2B1F18] via-[#3A281E] to-[#1F1611] px-4 pb-10 pt-12 text-white sm:px-6">
            <div className="mx-auto max-w-5xl">
              <div className="text-[11px] uppercase tracking-[0.3em] text-[#D9B48D]">{menu?.name || "كوفي بريميوم"}</div>
              <EditableText
                enabled={builderEnabled}
                value={heroTitle}
                className="mt-3 text-3xl font-semibold leading-tight sm:text-4xl"
                onCommit={(v) => builder?.updateSettings?.({ coffeePremiumHeroTitle: String(v || "") })}
              />
              <EditableText
                enabled={builderEnabled}
                value={heroSubtitle}
                className="mt-2 max-w-xl text-sm text-[#E6D0B8] sm:text-base"
                onCommit={(v) => builder?.updateSettings?.({ coffeePremiumHeroSubtitle: String(v || "") })}
              />
              <div className="mt-5 rounded-2xl border border-white/15 bg-white/10 p-2 backdrop-blur-sm">
                <input
                  type="text"
                  readOnly
                  value="بحث"
                  className="h-10 w-full rounded-xl border-0 bg-white px-3 text-sm text-zinc-500 outline-none"
                />
              </div>
            </div>
          </header>

          <main className="mx-auto mt-6 max-w-5xl px-4 sm:px-6">
            <section>
              <h2 className="text-xl font-semibold text-[#F8EEE2]">التصنيفات</h2>
              <div className="mt-3 flex gap-2 overflow-x-auto pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {(categories ?? []).map((category) => {
                  const active = String(category.id) === String(selectedCategory?.id);
                  return (
                    <button
                      key={category.id}
                      type="button"
                      onClick={() => setSelectedCategoryId(String(category.id))}
                      className={cn(
                        "shrink-0 rounded-full px-4 py-2 text-sm font-medium transition",
                        active
                          ? "text-white shadow-md"
                          : "border border-[#6D4C36]/50 bg-white text-[#6D4C36] hover:bg-[#FAF4ED]",
                      )}
                      style={active ? { background: accent } : undefined}
                    >
                      {category.name}
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {categoryItems.map((item) => {
                const optionGroups = Array.isArray(item.option_groups) ? item.option_groups : [];
                const hasOptions = optionGroups.length > 0;
                const hasPreferences = hasPreferenceCustomization(item);
                return (
                  <article
                    key={item.id}
                    className="overflow-hidden rounded-[1.7rem] border border-[#5C3E2B]/45 bg-[#2A1C13] shadow-[0_20px_60px_-30px_rgba(0,0,0,0.9)]"
                  >
                    <button
                      type="button"
                      disabled={!item.available}
                      onClick={() => openItemDetails(item)}
                      className="w-full text-start transition hover:brightness-[1.03] disabled:opacity-60"
                    >
                      <div className="aspect-[4/3] w-full overflow-hidden bg-[#3B2A1F]">
                        {item.image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={String(item.image)} alt="" className="h-full w-full object-cover" loading="lazy" />
                        ) : (
                          <div className="grid h-full w-full place-items-center text-3xl font-semibold text-[#D5B493]">{initials(item.name)}</div>
                        )}
                      </div>
                      <div className="space-y-2 p-4">
                        <div className="truncate text-2xl font-semibold text-[#F8EEE2]">{item.name}</div>
                        <div className="text-xs text-[#D9B998]">
                          {hasPreferences ? "اضغط للتخصيص" : hasOptions ? "اضغط للتفاصيل والخيارات" : "اضغط للتفاصيل"}
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="text-lg font-semibold tabular-nums text-[#F2D5B3]">{runtime?.formatMoney?.(item.price) || money(item.price)}</div>
                          <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white text-xl font-semibold text-[#8A5D3B]">+</span>
                        </div>
                      </div>
                    </button>
                  </article>
                );
              })}
            </section>
          </main>
        </>
      ) : (
        <div className="mx-auto max-w-3xl px-4 pb-32 pt-6 sm:px-6">
          <div className="rounded-[2rem] bg-white shadow-[0_30px_60px_-35px_rgba(0,0,0,0.5)]">
            <div className="relative overflow-hidden rounded-t-[2rem] bg-[#2B1F18] px-5 pb-4 pt-5">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={closeItemDetails}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/30 text-white"
                >
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
                    <path d="M15 6l-6 6 6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
                <button
                  type="button"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/30 text-white"
                >
                  <Icon id="heart" className="h-5 w-5" />
                </button>
              </div>
              <div className="mx-auto mt-4 h-44 w-44 overflow-hidden rounded-full border-4 border-white/15 bg-[#3A2A20] shadow-lg">
                {detailItem.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={String(detailItem.image)} alt="" className="h-full w-full object-cover" />
                ) : (
                  <div className="grid h-full w-full place-items-center text-4xl font-semibold text-[#D5B493]">{initials(detailItem.name)}</div>
                )}
              </div>
            </div>

            <div className="space-y-5 p-5 sm:p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="text-[11px] uppercase tracking-[0.24em] text-zinc-500">{detailItem.categoryName}</div>
                  <h2 className="mt-1 text-3xl font-semibold text-[#2C1F16]">{detailItem.name}</h2>
                </div>
                <div className="rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-sm font-semibold tabular-nums text-[#2C1F16]">
                  {runtime?.formatMoney?.(detailFinalPrice) || money(detailFinalPrice)}
                </div>
              </div>

              <p className="text-sm leading-relaxed text-zinc-600">
                {detailItem.description ||
                  "مشروب متوازن بنكهة قهوة واضحة ولمسة حليب ناعمة ونهاية دافئة."}
              </p>

              {(detailItem.optionGroups ?? []).map((group) => {
                const min = Math.max(0, Number(group.min_select ?? 0), group.required ? 1 : 0);
                const max = Math.max(1, Number(group.max_select ?? 1));
                const picked = detailSelections[group.id] ?? [];
                return (
                  <section key={group.id} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <h3 className="text-base font-semibold text-[#2C1F16]">{group.name}</h3>
                      <div className={cn("text-xs", isGroupSelectionValid(group) ? "text-emerald-600" : "text-amber-600")}>
                        {group.required ? `إجباري ${min}-${max}` : `اختياري الحد الأعلى ${max}`} · {picked.length}
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {(group.options ?? []).map((option) => {
                        const checked = picked.includes(Number(option.id));
                        return (
                          <button
                            key={option.id}
                            type="button"
                            onClick={() => toggleOption(group, option)}
                            className={cn(
                              "rounded-full border px-4 py-2 text-sm font-medium transition",
                              checked
                                ? "border-transparent text-white shadow-sm"
                                : "border-zinc-200 bg-zinc-50 text-zinc-700 hover:bg-zinc-100",
                            )}
                            style={checked ? { background: accent } : undefined}
                          >
                            {option.name}
                            {Number(option.price_delta || 0) > 0 ? ` (+${runtime?.formatMoney?.(option.price_delta) || money(option.price_delta)})` : ""}
                          </button>
                        );
                      })}
                    </div>
                  </section>
                );
              })}

              <div className="flex items-center justify-between gap-3 border-t border-zinc-100 pt-4">
                <div className="text-sm text-zinc-500">الكمية</div>
                <div className="inline-flex items-center gap-3 rounded-full border border-zinc-200 px-3 py-1.5">
                  <button type="button" onClick={() => setDetailQty((q) => Math.max(1, q - 1))} className="text-xl leading-none text-zinc-700">
                    -
                  </button>
                  <span className="min-w-5 text-center text-sm font-semibold text-zinc-800">{detailQty}</span>
                  <button type="button" onClick={() => setDetailQty((q) => Math.min(20, q + 1))} className="text-xl leading-none text-zinc-700">
                    +
                  </button>
                </div>
              </div>

              <div className="grid gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => addDetailToCart(false)}
                  disabled={!canAddDetail}
                  className="inline-flex h-12 items-center justify-center rounded-xl border border-[#8A5D3B]/40 bg-[#F8F2EB] text-sm font-semibold text-[#5A3A24] transition hover:bg-[#F1E7DA] disabled:opacity-45"
                >
                  إضافة إلى السلة
                </button>
                <button
                  type="button"
                  onClick={() => addDetailToCart(true)}
                  disabled={!canAddDetail}
                  className="inline-flex h-12 items-center justify-center rounded-xl text-sm font-semibold text-white transition hover:opacity-95 disabled:opacity-45"
                  style={{ background: accent }}
                >
                  شراء الآن
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <nav
        className={cn(
          "z-30 mx-auto max-w-3xl px-4 pb-3",
          builderEnabled ? "sticky bottom-0 mt-6" : "fixed inset-x-0 bottom-0",
        )}
      >
        <div className="flex items-center justify-between rounded-2xl border border-zinc-200/70 bg-white/95 px-4 py-2 shadow-xl backdrop-blur-sm">
          {[
            { id: "home", label: "الرئيسية" },
            { id: "heart", label: "المحفوظة" },
            { id: "grid", label: "تصفح" },
          ].map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "inline-flex flex-col items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-medium transition",
                  active ? "text-[#8A5D3B]" : "text-zinc-500 hover:text-zinc-700",
                )}
              >
                <Icon id={tab.id} className="h-5 w-5" />
                <span>{tab.label}</span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => runtime?.setCheckoutOpen?.(true)}
            className="relative inline-flex h-12 w-12 items-center justify-center rounded-full text-white shadow-md transition hover:opacity-95"
            style={{ background: accent }}
          >
            <Icon id="cart" className="h-5 w-5" />
            {(runtime?.cartCount || 0) > 0 ? (
              <span className="absolute -right-1 -top-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#2B1F18] px-1 text-[11px] font-semibold">
                {runtime.cartCount}
              </span>
            ) : null}
          </button>
        </div>
      </nav>
    </div>
  );
}

