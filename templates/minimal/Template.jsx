"use client";

import { useMemo, useRef, useState } from "react";
import { cn } from "../../components/ui/cn";
import SectionShell from "../../components/menu/builder/SectionShell";
import EditableText from "../../components/menu/builder/EditableText";

function formatPrice(value) {
  const num = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(num)) return "-";
  return new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(num);
}

function initials(name) {
  const s = String(name || "").trim();
  return (s[0] || "M").toUpperCase();
}

function hasItemCustomization(item) {
  const groups = Array.isArray(item?.option_groups) ? item.option_groups : [];
  return groups.some((group) => {
    const kind = String(group?.kind || "option");
    if (kind === "option") return (group?.options ?? []).length > 0;
    if (kind === "preference") {
      const inputType = String(group?.preference_input_type || "single");
      if (inputType === "text") return true;
      return (group?.options ?? []).length > 0;
    }
    return false;
  });
}

export default function MinimalTemplate({ menu, categories, settings, runtime, builder }) {
  const sections = Array.isArray(settings?.sections) ? settings.sections : [];
  const layout = String(settings?.layout || "grid");
  const showImages = Boolean(settings?.showImages);
  const builderEnabled = Boolean(builder?.enabled);
  const heroRef = useRef(null);
  const sectionRefs = useRef(new Map());
  const [activeCatId, setActiveCatId] = useState(() => String(categories?.[0]?.id || ""));
  const allItemsFlat = useMemo(() => {
    const all = [];
    for (const c of categories ?? []) for (const it of c.items ?? []) all.push({ ...it, id: String(it.id) });
    return all;
  }, [categories]);

  const itemsCount = useMemo(
    () => categories.reduce((sum, c) => sum + Number((c.items || []).length), 0),
    [categories],
  );

  function scrollToCategory(id) {
    const el = sectionRefs.current.get(String(id));
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      setActiveCatId(String(id));
    }
  }

  function renderHero() {
    return (
      <div
        ref={heroRef}
        className="overflow-hidden rounded-[var(--safrah-radius)] border border-zinc-200/70 bg-white shadow-soft"
      >
        <div className="p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="text-xs font-semibold tracking-wide text-zinc-500">
                {itemsCount} صنف
              </div>
              <h1 className="mt-1 truncate text-2xl font-semibold tracking-tight text-zinc-900">
                {menu?.name || "القائمة"}
              </h1>
              <div className="mt-2 flex flex-wrap gap-2 text-sm text-zinc-600">
                {menu?.phone ? <span>{menu.phone}</span> : null}
                {menu?.whatsapp ? <span>{menu.whatsapp}</span> : null}
              </div>
            </div>

            <div
              className="h-10 w-10 shrink-0 rounded-[calc(var(--safrah-radius)-6px)]"
              style={{ background: "var(--safrah-primary)" }}
              aria-hidden="true"
            />
          </div>
        </div>
      </div>
    );
  }

  function renderCategories() {
    return (
      <>
        {/* Tabs */}
        {categories.length ? (
          <div className="sticky top-2 z-20 mt-5">
            <div className="rounded-[var(--safrah-radius)] border border-zinc-200/70 bg-white/80 px-2 py-2 shadow-soft backdrop-blur">
              <div className="flex snap-x snap-mandatory gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                <button
                  type="button"
                  onClick={() => heroRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })}
                  className={cn(
                    "shrink-0 snap-start rounded-full px-3 py-1.5 text-sm font-medium transition",
                    "text-zinc-700 hover:bg-zinc-100",
                  )}
                >
                  الأعلى
                </button>
                {categories.map((c) => {
                  const id = String(c.id);
                  const active = id === activeCatId;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => scrollToCategory(id)}
                      className={cn(
                        "shrink-0 snap-start rounded-full px-3 py-1.5 text-sm font-medium transition",
                        active ? "text-white" : "text-zinc-700 hover:bg-zinc-100",
                      )}
                      style={active ? { background: "var(--safrah-primary)" } : undefined}
                    >
                      {c.name}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        ) : null}

        {/* Content */}
        <div className="mt-6 space-y-8" style={{ gap: "var(--safrah-space)" }}>
          {categories.map((cat) => (
            <section
              key={cat.id}
              ref={(el) => {
                if (!el) return;
                sectionRefs.current.set(String(cat.id), el);
              }}
              className="scroll-mt-24"
            >
              <div className="mb-3 flex items-center justify-between gap-3">
                <h2 className="text-base font-semibold text-zinc-900">{cat.name}</h2>
                <div className="text-xs text-zinc-500">{(cat.items ?? []).length} صنف</div>
              </div>

              {layout === "list" ? (
                <div className="overflow-hidden rounded-[var(--safrah-radius)] border border-zinc-200/70 bg-white">
                  {(cat.items ?? []).map((it, idx) => (
                    <div
                      key={it.id}
                      className={cn(
                        "flex items-center justify-between gap-4 px-4 py-3",
                        idx ? "border-t border-zinc-100" : null,
                        !it.available ? "opacity-60" : null,
                      )}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        {showImages ? (
                          <div className="h-14 w-14 shrink-0 overflow-hidden rounded-[calc(var(--safrah-radius)-6px)] border border-zinc-200 bg-zinc-50">
                            {it.image ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={String(it.image)} alt="" className="h-full w-full object-cover" loading="lazy" />
                            ) : (
                              <div className="grid h-full w-full place-items-center text-sm font-semibold text-zinc-500">
                                {initials(it.name)}
                              </div>
                            )}
                          </div>
                        ) : null}
                        <div className="min-w-0">
                          <div className="truncate text-sm font-semibold text-zinc-900">{it.name}</div>
                          <div className="mt-1 text-sm font-semibold text-zinc-900">{formatPrice(it.price)}</div>
                        </div>
                      </div>
                      <div className="shrink-0">
                        {!it.available ? (
                          <span className="shrink-0 rounded-full border border-zinc-200/70 bg-white px-2 py-0.5 text-xs font-semibold text-zinc-700">
                            غير متوفر
                          </span>
                        ) : runtime?.orderingEnabled ? (
                          <button
                            type="button"
                            onClick={() => runtime.addToCart(String(it.id))}
                            className="inline-flex items-center justify-center rounded-full px-3 py-1.5 text-xs font-semibold text-white"
                            style={{ background: "var(--safrah-primary)" }}
                          >
                            {hasItemCustomization(it) ? "تخصيص" : "إضافة"}
                          </button>
                        ) : null}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {(cat.items ?? []).map((it) => (
                    <div
                      key={it.id}
                      className={cn(
                        "flex flex-col overflow-hidden rounded-[var(--safrah-radius)] border border-zinc-200/70 bg-white",
                        !it.available ? "opacity-60" : null,
                      )}
                    >
                      {showImages ? (
                        <div className="aspect-[4/3] w-full shrink-0 overflow-hidden border-b border-zinc-200/70 bg-zinc-50">
                          {it.image ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={String(it.image)} alt="" className="h-full w-full object-cover" loading="lazy" />
                          ) : (
                            <div className="grid h-full w-full place-items-center text-lg font-semibold text-zinc-500">
                              {initials(it.name)}
                            </div>
                          )}
                        </div>
                      ) : null}
                      <div className="flex flex-1 flex-col p-4">
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-sm font-semibold text-zinc-900">{it.name}</div>
                          <div className="mt-1 text-sm font-semibold text-zinc-900">{formatPrice(it.price)}</div>
                          {hasItemCustomization(it) ? (
                            <div className="mt-1 text-[11px] text-zinc-500">خصص الصنف قبل الإضافة</div>
                          ) : null}
                        </div>
                        <div className="mt-3 flex shrink-0 justify-end">
                          {!it.available ? (
                            <span className="rounded-full border border-zinc-200/70 bg-white px-2 py-0.5 text-xs font-semibold text-zinc-700">
                              غير متوفر
                            </span>
                          ) : runtime?.orderingEnabled ? (
                            <button
                              type="button"
                              onClick={() => runtime.addToCart(String(it.id))}
                              className="inline-flex items-center justify-center rounded-full px-3 py-1.5 text-xs font-semibold text-white"
                              style={{ background: "var(--safrah-primary)" }}
                            >
                              {hasItemCustomization(it) ? "تخصيص" : "إضافة"}
                            </button>
                          ) : null}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          ))}
        </div>
      </>
    );
  }

  function renderBanner(props, sectionId) {
    const sk = sectionId || "banner";
    const title = String(props?.title || "عرض خاص");
    const subtitle = String(props?.subtitle || "");
    const ctaLabel = String(props?.ctaLabel || "").trim();
    const ctaHref = String(props?.ctaHref || "").trim();

    return (
      <div className="mt-6 overflow-hidden rounded-[var(--safrah-radius)] border border-zinc-200/70 bg-white shadow-soft">
        <div className="p-5 sm:p-6">
          <EditableText
            enabled={builderEnabled}
            value={title}
            className="text-sm font-semibold text-zinc-900"
            onCommit={(v) => builder?.updateSectionProps?.(sk, { title: String(v || "") })}
          />
          <EditableText
            enabled={builderEnabled}
            value={subtitle}
            placeholder="Subtitle…"
            className="mt-1 text-sm text-zinc-600"
            onCommit={(v) => builder?.updateSectionProps?.(sk, { subtitle: String(v || "") })}
          />
          {ctaLabel && ctaHref ? (
            <a
              href={ctaHref}
              className="mt-4 inline-flex items-center justify-center rounded-full px-4 py-2 text-sm font-semibold text-white transition hover:opacity-95"
              style={{ background: "var(--safrah-primary)" }}
            >
              <EditableText
                enabled={builderEnabled}
                value={ctaLabel}
                className="text-sm font-semibold text-white"
                onCommit={(v) => builder?.updateSectionProps?.(sk, { ctaLabel: String(v || "") })}
                as="span"
              />
            </a>
          ) : null}
        </div>
      </div>
    );
  }

  function renderFeaturedItems(props, sectionId) {
    const sk = sectionId || "featuredItems";
    const title = String(props?.title || "الأصناف المميزة");
    const maxItems = Math.max(1, Math.min(24, Number(props?.maxItems || 6)));
    const wanted = Array.isArray(props?.itemIds) ? props.itemIds.map(String) : [];

    const byId = new Map(allItemsFlat.map((it) => [String(it.id), it]));
    const picked = wanted.length ? wanted.map((id) => byId.get(id)).filter(Boolean) : allItemsFlat.slice(0, maxItems);
    const final = picked.slice(0, maxItems);
    if (!final.length) return null;

    return (
      <div className="mt-8">
        <div className="mb-3 flex items-center justify-between gap-3">
          <EditableText
            enabled={builderEnabled}
            value={title}
            className="text-base font-semibold text-zinc-900"
            onCommit={(v) => builder?.updateSectionProps?.(sk, { title: String(v || "") })}
          />
          <div className="text-xs text-zinc-500">{final.length} صنف</div>
        </div>
        {layout === "list" ? (
          <div className="overflow-hidden rounded-[var(--safrah-radius)] border border-zinc-200/70 bg-white">
            {final.map((it, idx) => (
              <div
                key={it.id}
                className={cn(
                  "flex items-center justify-between gap-4 px-4 py-3",
                  idx ? "border-t border-zinc-100" : null,
                  !it.available ? "opacity-60" : null,
                )}
              >
                <div className="flex min-w-0 items-center gap-3">
                  {showImages ? (
                    <div className="h-14 w-14 shrink-0 overflow-hidden rounded-[calc(var(--safrah-radius)-6px)] border border-zinc-200 bg-zinc-50">
                      {it.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={String(it.image)} alt="" className="h-full w-full object-cover" loading="lazy" />
                      ) : (
                        <div className="grid h-full w-full place-items-center text-sm font-semibold text-zinc-500">
                          {initials(it.name)}
                        </div>
                      )}
                    </div>
                  ) : null}
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold text-zinc-900">{it.name}</div>
                    <div className="mt-1 text-sm font-semibold text-zinc-900">{formatPrice(it.price)}</div>
                  </div>
                </div>
                {it.available && runtime?.orderingEnabled ? (
                  <button
                    type="button"
                    onClick={() => runtime.addToCart(String(it.id))}
                    className="inline-flex items-center justify-center rounded-full px-3 py-1.5 text-xs font-semibold text-white"
                    style={{ background: "var(--safrah-primary)" }}
                  >
                    {hasItemCustomization(it) ? "تخصيص" : "إضافة"}
                  </button>
                ) : null}
              </div>
            ))}
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {final.map((it) => (
              <div
                key={it.id}
                className={cn(
                  "flex flex-col overflow-hidden rounded-[var(--safrah-radius)] border border-zinc-200/70 bg-white",
                  !it.available ? "opacity-60" : null,
                )}
              >
                {showImages ? (
                  <div className="aspect-[4/3] w-full shrink-0 overflow-hidden border-b border-zinc-200/70 bg-zinc-50">
                    {it.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={String(it.image)} alt="" className="h-full w-full object-cover" loading="lazy" />
                    ) : (
                      <div className="grid h-full w-full place-items-center text-lg font-semibold text-zinc-500">
                        {initials(it.name)}
                      </div>
                    )}
                  </div>
                ) : null}
                <div className="flex flex-1 flex-col p-4">
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-semibold text-zinc-900">{it.name}</div>
                    <div className="mt-1 text-sm font-semibold text-zinc-900">{formatPrice(it.price)}</div>
                    {hasItemCustomization(it) ? (
                      <div className="mt-1 text-[11px] text-zinc-500">خصص الصنف قبل الإضافة</div>
                    ) : null}
                  </div>
                  <div className="mt-3 flex shrink-0 justify-end">
                    {it.available && runtime?.orderingEnabled ? (
                      <button
                        type="button"
                        onClick={() => runtime.addToCart(String(it.id))}
                        className="inline-flex items-center justify-center rounded-full px-3 py-1.5 text-xs font-semibold text-white"
                        style={{ background: "var(--safrah-primary)" }}
                      >
                        {hasItemCustomization(it) ? "تخصيص" : "إضافة"}
                      </button>
                    ) : null}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  function renderFooter() {
    return (
      <div className="pt-10 text-center text-xs text-zinc-500">
        مشغّل بواسطة <span className="font-semibold text-zinc-700">سفرة</span>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
      {sections.length
        ? sections
            .filter((s) => s && s.enabled !== false)
            .map((s, idx) => {
              const content =
                s.type === "hero"
                  ? renderHero()
                  : s.type === "banner"
                    ? renderBanner(s.props, s.id)
                    : String(s.type).toLowerCase() === "featureditems"
                      ? renderFeaturedItems(s.props, s.id)
                      : s.type === "categories"
                        ? renderCategories()
                        : s.type === "footer"
                          ? renderFooter()
                          : null;
              if (!content) return null;
              return builderEnabled ? (
                <SectionShell key={s.id} section={s} index={idx} builder={builder}>
                  {content}
                </SectionShell>
              ) : (
                <div key={s.id}>{content}</div>
              );
            })
        : (
            <>
              {renderHero()}
              {renderBanner()}
              {renderFeaturedItems()}
              {renderCategories()}
              {renderFooter()}
            </>
          )}

    </div>
  );
}

