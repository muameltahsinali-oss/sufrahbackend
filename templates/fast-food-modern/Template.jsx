"use client";

import { useMemo, useRef, useState } from "react";
import { cn } from "../../components/ui/cn";
import EditableText from "../../components/menu/builder/EditableText";
import { useFlatItems } from "../_shared/hooks/useFlatItems";
import { useScrollSpy } from "../_shared/hooks/useScrollSpy";
import Banner from "../_shared/parts/Banner";
import CategoryTabs from "../_shared/parts/CategoryTabs";
import Footer from "../_shared/parts/Footer";
import SectionsPipe from "../_shared/parts/SectionsPipe";
import SectionHeaderRow from "../_shared/parts/SectionHeaderRow";
import ItemCard from "../_shared/parts/ItemCard";
import { renderUniversalSection } from "../_shared/parts/renderUniversalSection";

/** @param {import('../_shared/propsContract').TemplateProps} props */
export default function FastFoodModernTemplate({ menu, categories, settings, runtime, builder }) {
  const builderEnabled = Boolean(builder?.enabled);
  const flat = useFlatItems(categories);
  const categoryMode = String(settings?.categoryMode || "tabs").toLowerCase();
  const showImages = Boolean(settings?.showImages);
  const extras = settings?.extras && typeof settings.extras === "object" ? settings.extras : {};

  const [query, setQuery] = useState("");
  const [activeBottom, setActiveBottom] = useState("home");
  const ids = (categories || []).map((c) => String(c.id));
  const { sectionRefs, activeId, scrollTo } = useScrollSpy(ids);
  const homeRef = useRef(null);
  const featuredRef = useRef(null);
  const categoriesRef = useRef(null);
  const footerRef = useRef(null);

  const filteredCategories = useMemo(() => {
    const q = String(query || "").trim().toLowerCase();
    if (!q) return categories || [];
    const out = [];
    for (const cat of categories || []) {
      const items = (cat?.items || []).filter((it) => String(it?.name || "").toLowerCase().includes(q));
      if (items.length > 0) out.push({ ...cat, items });
    }
    return out;
  }, [categories, query]);

  const tabsCategories = useMemo(() => {
    if (categoryMode !== "tabswithall") return filteredCategories;
    return [{ id: "__all__", name: "All", items: [] }, ...(filteredCategories || [])];
  }, [filteredCategories, categoryMode]);

  const searchEmpty = query && filteredCategories.length === 0;

  function smoothTo(ref, fallback = homeRef) {
    const target = ref?.current || fallback?.current || null;
    if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function handleBottomNav(event) {
    const key = typeof event === "string" ? event : String(event?.key || "");
    const target = typeof event === "string" ? event : String(event?.target || key);
    const t = target.toLowerCase();
    if (t === "home") smoothTo(homeRef);
    if (t === "popular") smoothTo(featuredRef, homeRef);
    if (t === "menu") smoothTo(categoriesRef, featuredRef);
    if (t === "account") smoothTo(footerRef, categoriesRef);
    setActiveBottom(key);
  }

  function resolveHeroConfig(section) {
    const sectionProps = section?.props && typeof section.props === "object" ? section.props : {};
    return {
      title: String(sectionProps.title || extras.heroTitle || "Choose Your Favorite Food"),
      searchEnabled: Boolean(sectionProps.searchEnabled ?? extras.searchEnabled ?? true),
    };
  }

  function updateHeroValue(sectionId, patch) {
    if (!builderEnabled) return;
    if (sectionId) {
      builder?.updateSectionProps?.(sectionId, patch);
      return;
    }
    const next = { ...extras };
    if ("title" in patch) next.heroTitle = String(patch.title || "");
    if ("searchEnabled" in patch) next.searchEnabled = Boolean(patch.searchEnabled);
    builder?.updateSettings?.({ extras: next });
  }

  function renderCardRail(items, catName) {
    return (
      <div className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-1">
        {(items || []).map((it) => (
          <div key={String(it.id)} className="w-[48%] min-w-[170px] max-w-[200px] snap-start">
            <ItemCard
              item={it}
              settings={settings}
              runtime={runtime}
              variant="card"
              tone="light"
              showImages={showImages}
              categoryName={catName}
            />
          </div>
        ))}
      </div>
    );
  }

  function renderHero(section) {
    const sectionId = section?.id ? String(section.id) : undefined;
    const cfg = resolveHeroConfig(section);
    const words = cfg.title.split(" ");
    const highlight = words.pop() || "";
    const head = words.join(" ");
    return (
      <div ref={homeRef} className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="h-12 w-12 overflow-hidden rounded-full bg-zinc-100 shadow-soft">
            {settings?.logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={String(settings.logo)} alt="" className="h-full w-full object-cover" />
            ) : (
              <div className="grid h-full w-full place-items-center text-xs font-semibold text-zinc-500">
                {String(menu?.name || "SF").slice(0, 2).toUpperCase()}
              </div>
            )}
          </div>
          <button type="button" className="grid h-10 w-10 place-items-center rounded-full border border-zinc-200 bg-white text-zinc-700 shadow-soft" aria-label="Notifications">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
              <path d="M15 17h5l-1.4-1.4A2 2 0 0 1 18 14.2V11a6 6 0 1 0-12 0v3.2c0 .5-.2 1-.6 1.4L4 17h5" />
              <path d="M9.5 19a2.5 2.5 0 0 0 5 0" />
            </svg>
          </button>
        </div>

        <div className="space-y-1">
          <EditableText
            enabled={builderEnabled}
            value={head}
            className="text-[40px] leading-[1.02] font-black tracking-tight text-zinc-900"
            as="h1"
            onCommit={(v) => updateHeroValue(sectionId, { title: `${String(v || "").trim()} ${highlight}`.trim() })}
          />
          <div className="text-[40px] leading-[1.02] font-black tracking-tight" style={{ color: "var(--safrah-primary)" }}>
            {highlight}
          </div>
        </div>

        {cfg.searchEnabled ? (
          <div className="rounded-[var(--safrah-radius)] bg-white shadow-soft">
            <div className="flex items-center gap-3">
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search"
                className="h-11 w-full rounded-full bg-zinc-100 px-5 text-sm outline-none transition focus:ring-2 focus:ring-[var(--safrah-primary)]"
              />
              <button
                type="button"
                className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-white shadow-soft"
                style={{ background: "var(--safrah-primary)" }}
                aria-label="Filter options"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="4" y1="7" x2="20" y2="7" />
                  <circle cx="10" cy="7" r="1.8" fill="currentColor" />
                  <line x1="4" y1="12" x2="20" y2="12" />
                  <circle cx="15" cy="12" r="1.8" fill="currentColor" />
                  <line x1="4" y1="17" x2="20" y2="17" />
                  <circle cx="8" cy="17" r="1.8" fill="currentColor" />
                </svg>
              </button>
            </div>
          </div>
        ) : null}
      </div>
    );
  }

  function renderSection(s) {
    if (s.type === "hero") return <div>{renderHero(s)}</div>;
    if (s.type === "banner") {
      return <Banner props={s.props} sectionId={s.id} builder={builder} builderEnabled={builderEnabled} tone="light" variant="soft" defaultTitle="Mobile deals" />;
    }
    if (String(s.type).toLowerCase() === "featureditems") {
      const listTitle = String(s?.props?.listTitle || "Popular Food");
      const listActionText = String(s?.props?.listActionText || "See All");
      const maxItems = Math.max(1, Math.min(20, Number(s?.props?.maxItems || 8)));
      const wanted = Array.isArray(s?.props?.itemIds) ? s.props.itemIds.map(String) : [];
      const byId = new Map((flat || []).map((it) => [String(it.id), it]));
      const picked = wanted.length ? wanted.map((id) => byId.get(id)).filter(Boolean) : (flat || []).slice(0, maxItems);
      const final = picked.slice(0, maxItems);
      if (final.length === 0) return null;
      return (
        <div ref={featuredRef}>
          <SectionHeaderRow sectionId={s.id} title={listTitle} actionText={listActionText} builder={builder} builderEnabled={builderEnabled} />
          {renderCardRail(final, "")}
        </div>
      );
    }
    if (s.type === "categories") {
      const listTitle = String(s?.props?.listTitle || "Nearest");
      const listActionText = String(s?.props?.listActionText || "See All");
      return (
        <div ref={categoriesRef}>
          <SectionHeaderRow sectionId={s.id} title={listTitle} actionText={listActionText} builder={builder} builderEnabled={builderEnabled} />
          {categoryMode !== "allonly" ? (
            <CategoryTabs
              categories={tabsCategories}
              activeId={activeId}
              onSelect={(id) => {
                if (String(id) === "__all__") {
                  smoothTo(categoriesRef, homeRef);
                  return;
                }
                scrollTo(id);
              }}
              tone="light"
              className="mt-2"
            />
          ) : null}
          {searchEmpty ? (
            <div className="mt-4 rounded-[var(--safrah-radius)] bg-white p-6 text-center text-sm text-zinc-600 shadow-soft">
              لا توجد نتائج مطابقة للبحث.
            </div>
          ) : (
            <div className="mt-4 space-y-6">
              {filteredCategories.map((cat) => (
                <section
                  key={String(cat.id)}
                  ref={(el) => {
                    if (!el || !sectionRefs?.current) return;
                    sectionRefs.current.set(String(cat.id), el);
                  }}
                  className="space-y-3"
                >
                  <SectionHeaderRow
                    sectionId={s.id}
                    title={String(cat.name || "Category")}
                    actionText={listActionText}
                    builder={builder}
                    builderEnabled={false}
                    className="mb-2 mt-0"
                  />
                  {renderCardRail(cat.items || [], cat.name)}
                </section>
              ))}
            </div>
          )}
        </div>
      );
    }
    if (s.type === "footer") return <div ref={footerRef}><Footer tone="light" /></div>;
    return renderUniversalSection(s, {
      tone: "light",
      settings,
      runtime,
      builder,
      builderEnabled,
      categories: filteredCategories,
      activeCategoryId: activeId,
      onSelectCategory: scrollTo,
      flatItems: flat,
      bottomNavActiveKey: activeBottom,
      onBottomNavNavigate: handleBottomNav,
    });
  }

  return (
    <div className={cn("mx-auto w-full max-w-md px-3 pb-24 pt-4 sm:max-w-lg sm:px-4 lg:max-w-xl lg:px-5")}>
      <SectionsPipe
        sections={settings?.sections}
        renderSection={renderSection}
        builder={builder}
        fallback={
          <>
            {renderHero()}
            {searchEmpty ? (
              <div className="mt-4 rounded-[var(--safrah-radius)] bg-white p-6 text-center text-sm text-zinc-600 shadow-soft">
                لا توجد نتائج مطابقة للبحث.
              </div>
            ) : (
              <div ref={categoriesRef}>
                <SectionHeaderRow sectionId={undefined} title="Nearest" actionText="See All" builder={builder} builderEnabled={builderEnabled} />
                <div className="mt-4 space-y-6">
                  {filteredCategories.map((cat) => (
                    <section key={String(cat.id)} className="space-y-3">
                      <SectionHeaderRow sectionId={undefined} title={String(cat.name || "Category")} actionText="See All" builder={builder} builderEnabled={false} className="mb-2 mt-0" />
                      {renderCardRail(cat.items || [], cat.name)}
                    </section>
                  ))}
                </div>
              </div>
            )}
            <div ref={footerRef}><Footer tone="light" /></div>
          </>
        }
      />

      <div className="fixed inset-x-0 bottom-4 z-30 mx-auto w-full max-w-md px-3 sm:max-w-lg sm:px-4 lg:max-w-xl lg:px-5">
        <div className="mx-auto flex w-full max-w-sm items-center justify-between rounded-full px-6 py-3 text-white shadow-card" style={{ background: "var(--safrah-primary)" }}>
          {[
            { key: "home", target: "home", icon: "home" },
            { key: "popular", target: "popular", icon: "heart" },
            { key: "menu", target: "menu", icon: "cart" },
            { key: "account", target: "account", icon: "user" },
          ].map((item) => {
            const active = activeBottom === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => handleBottomNav(item)}
                className={cn(
                  "grid h-9 w-9 place-items-center rounded-full transition",
                  active ? "bg-white text-zinc-900" : "text-white/90 hover:bg-white/10",
                )}
                aria-label={item.key}
              >
                {item.icon === "home" ? (
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d="M3 10.5 12 4l9 6.5" /><path d="M6.5 9.5V20h11V9.5" /></svg>
                ) : item.icon === "heart" ? (
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" /></svg>
                ) : item.icon === "cart" ? (
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><circle cx="9" cy="20" r="1.6" /><circle cx="18" cy="20" r="1.6" /><path d="M3 4h2l2.1 11h11.7l1.6-7H7" /></svg>
                ) : (
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="4" /><path d="M4 20a8 8 0 0 1 16 0" /></svg>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

"use client";

import { useMemo, useRef, useState } from "react";
import { cn } from "../../components/ui/cn";
import EditableText from "../../components/menu/builder/EditableText";
import { useFlatItems } from "../_shared/hooks/useFlatItems";
import { useScrollSpy } from "../_shared/hooks/useScrollSpy";
import Banner from "../_shared/parts/Banner";
import CategoryTabs from "../_shared/parts/CategoryTabs";
import Footer from "../_shared/parts/Footer";
import SectionsPipe from "../_shared/parts/SectionsPipe";
import SectionHeaderRow from "../_shared/parts/SectionHeaderRow";
import ItemCard from "../_shared/parts/ItemCard";
import { renderUniversalSection } from "../_shared/parts/renderUniversalSection";

/** @param {import('../_shared/propsContract').TemplateProps} props */
export default function FastFoodModernTemplate({ menu, categories, settings, runtime, builder }) {
  const builderEnabled = Boolean(builder?.enabled);
  const flat = useFlatItems(categories);
  const categoryMode = String(settings?.categoryMode || "tabs").toLowerCase();
  const showImages = Boolean(settings?.showImages);
  const extras = settings?.extras && typeof settings.extras === "object" ? settings.extras : {};

  const [query, setQuery] = useState("");
  const [activeBottom, setActiveBottom] = useState("home");
  const ids = (categories || []).map((c) => String(c.id));
  const { sectionRefs, activeId, scrollTo } = useScrollSpy(ids);
  const homeRef = useRef(null);
  const featuredRef = useRef(null);
  const categoriesRef = useRef(null);
  const footerRef = useRef(null);

  const filteredCategories = useMemo(() => {
    const q = String(query || "").trim().toLowerCase();
    if (!q) return categories || [];
    const out = [];
    for (const cat of categories || []) {
      const items = (cat?.items || []).filter((it) => String(it?.name || "").toLowerCase().includes(q));
      if (items.length > 0) out.push({ ...cat, items });
    }
    return out;
  }, [categories, query]);

  const tabsCategories = useMemo(() => {
    if (categoryMode !== "tabswithall") return filteredCategories;
    return [{ id: "__all__", name: "All", items: [] }, ...(filteredCategories || [])];
  }, [filteredCategories, categoryMode]);

  const searchEmpty = query && filteredCategories.length === 0;

  function smoothTo(ref, fallback = homeRef) {
    const target = ref?.current || fallback?.current || null;
    if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function handleBottomNav(event) {
    const key = typeof event === "string" ? event : String(event?.key || "");
    const target = typeof event === "string" ? event : String(event?.target || key);
    const t = target.toLowerCase();
    if (t === "home") smoothTo(homeRef);
    if (t === "popular") smoothTo(featuredRef, homeRef);
    if (t === "menu") smoothTo(categoriesRef, featuredRef);
    if (t === "account") smoothTo(footerRef, categoriesRef);
    setActiveBottom(key);
  }

  function resolveHeroConfig(section) {
    const sectionProps = section?.props && typeof section.props === "object" ? section.props : {};
    return {
      title: String(sectionProps.title || extras.heroTitle || "Choose Your Favorite Food"),
      searchEnabled: Boolean(sectionProps.searchEnabled ?? extras.searchEnabled ?? true),
    };
  }

  function updateHeroValue(sectionId, patch) {
    if (!builderEnabled) return;
    if (sectionId) {
      builder?.updateSectionProps?.(sectionId, patch);
      return;
    }
    const next = { ...extras };
    if ("title" in patch) next.heroTitle = String(patch.title || "");
    if ("searchEnabled" in patch) next.searchEnabled = Boolean(patch.searchEnabled);
    builder?.updateSettings?.({ extras: next });
  }

  function renderCardRail(items, catName) {
    return (
      <div className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-1">
        {(items || []).map((it) => (
          <div key={String(it.id)} className="w-[48%] min-w-[170px] max-w-[200px] snap-start">
            <ItemCard
              item={it}
              settings={settings}
              runtime={runtime}
              variant="card"
              tone="light"
              showImages={showImages}
              categoryName={catName}
            />
          </div>
        ))}
      </div>
    );
  }

  function renderHero(section) {
    const sectionId = section?.id ? String(section.id) : undefined;
    const cfg = resolveHeroConfig(section);
    const words = cfg.title.split(" ");
    const highlight = words.pop() || "";
    const head = words.join(" ");
    return (
      <div ref={homeRef} className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="h-12 w-12 overflow-hidden rounded-full bg-zinc-100 shadow-soft">
            {settings?.logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={String(settings.logo)} alt="" className="h-full w-full object-cover" />
            ) : (
              <div className="grid h-full w-full place-items-center text-xs font-semibold text-zinc-500">
                {String(menu?.name || "SF").slice(0, 2).toUpperCase()}
              </div>
            )}
          </div>
          <button type="button" className="grid h-10 w-10 place-items-center rounded-full border border-zinc-200 bg-white text-zinc-700 shadow-soft" aria-label="Notifications">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
              <path d="M15 17h5l-1.4-1.4A2 2 0 0 1 18 14.2V11a6 6 0 1 0-12 0v3.2c0 .5-.2 1-.6 1.4L4 17h5" />
              <path d="M9.5 19a2.5 2.5 0 0 0 5 0" />
            </svg>
          </button>
        </div>

        <div className="space-y-1">
          <EditableText
            enabled={builderEnabled}
            value={head}
            className="text-[40px] leading-[1.02] font-black tracking-tight text-zinc-900"
            as="h1"
            onCommit={(v) => updateHeroValue(sectionId, { title: `${String(v || "").trim()} ${highlight}`.trim() })}
          />
          <div className="text-[40px] leading-[1.02] font-black tracking-tight" style={{ color: "var(--safrah-primary)" }}>
            {highlight}
          </div>
        </div>

        {cfg.searchEnabled ? (
          <div className="rounded-[var(--safrah-radius)] bg-white shadow-soft">
            <div className="flex items-center gap-3">
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search"
                className="h-11 w-full rounded-full bg-zinc-100 px-5 text-sm outline-none transition focus:ring-2 focus:ring-[var(--safrah-primary)]"
              />
              <button
                type="button"
                className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-white shadow-soft"
                style={{ background: "var(--safrah-primary)" }}
                aria-label="Filter options"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="4" y1="7" x2="20" y2="7" />
                  <circle cx="10" cy="7" r="1.8" fill="currentColor" />
                  <line x1="4" y1="12" x2="20" y2="12" />
                  <circle cx="15" cy="12" r="1.8" fill="currentColor" />
                  <line x1="4" y1="17" x2="20" y2="17" />
                  <circle cx="8" cy="17" r="1.8" fill="currentColor" />
                </svg>
              </button>
            </div>
          </div>
        ) : null}
      </div>
    );
  }

  function renderSection(s) {
    if (s.type === "hero") return <div>{renderHero(s)}</div>;
    if (s.type === "banner") {
      return <Banner props={s.props} sectionId={s.id} builder={builder} builderEnabled={builderEnabled} tone="light" variant="soft" defaultTitle="Mobile deals" />;
    }
    if (String(s.type).toLowerCase() === "featureditems") {
      const listTitle = String(s?.props?.listTitle || "Popular Food");
      const listActionText = String(s?.props?.listActionText || "See All");
      const maxItems = Math.max(1, Math.min(20, Number(s?.props?.maxItems || 8)));
      const wanted = Array.isArray(s?.props?.itemIds) ? s.props.itemIds.map(String) : [];
      const byId = new Map((flat || []).map((it) => [String(it.id), it]));
      const picked = wanted.length ? wanted.map((id) => byId.get(id)).filter(Boolean) : (flat || []).slice(0, maxItems);
      const final = picked.slice(0, maxItems);
      if (final.length === 0) return null;
      return (
        <div ref={featuredRef}>
          <SectionHeaderRow sectionId={s.id} title={listTitle} actionText={listActionText} builder={builder} builderEnabled={builderEnabled} />
          {renderCardRail(final, "")}
        </div>
      );
    }
    if (s.type === "categories") {
      const listTitle = String(s?.props?.listTitle || "Nearest");
      const listActionText = String(s?.props?.listActionText || "See All");
      return (
        <div ref={categoriesRef}>
          <SectionHeaderRow sectionId={s.id} title={listTitle} actionText={listActionText} builder={builder} builderEnabled={builderEnabled} />
          {categoryMode !== "allonly" ? (
            <CategoryTabs
              categories={tabsCategories}
              activeId={activeId}
              onSelect={(id) => {
                if (String(id) === "__all__") {
                  smoothTo(categoriesRef, homeRef);
                  return;
                }
                scrollTo(id);
              }}
              tone="light"
              className="mt-2"
            />
          ) : null}
          {searchEmpty ? (
            <div className="mt-4 rounded-[var(--safrah-radius)] bg-white p-6 text-center text-sm text-zinc-600 shadow-soft">
              لا توجد نتائج مطابقة للبحث.
            </div>
          ) : (
            <div className="mt-4 space-y-6">
              {filteredCategories.map((cat) => (
                <section
                  key={String(cat.id)}
                  ref={(el) => {
                    if (!el || !sectionRefs?.current) return;
                    sectionRefs.current.set(String(cat.id), el);
                  }}
                  className="space-y-3"
                >
                  <SectionHeaderRow
                    sectionId={s.id}
                    title={String(cat.name || "Category")}
                    actionText={listActionText}
                    builder={builder}
                    builderEnabled={false}
                    className="mb-2 mt-0"
                  />
                  {renderCardRail(cat.items || [], cat.name)}
                </section>
              ))}
            </div>
          )}
        </div>
      );
    }
    if (s.type === "footer") return <div ref={footerRef}><Footer tone="light" /></div>;
    return renderUniversalSection(s, {
      tone: "light",
      settings,
      runtime,
      builder,
      builderEnabled,
      categories: filteredCategories,
      activeCategoryId: activeId,
      onSelectCategory: scrollTo,
      flatItems: flat,
      bottomNavActiveKey: activeBottom,
      onBottomNavNavigate: handleBottomNav,
    });
  }

  return (
    <div className={cn("mx-auto w-full max-w-md px-3 pb-24 pt-4 sm:max-w-lg sm:px-4 lg:max-w-xl lg:px-5")}>
      <SectionsPipe
        sections={settings?.sections}
        renderSection={renderSection}
        builder={builder}
        fallback={
          <>
            {renderHero()}
            {searchEmpty ? (
              <div className="mt-4 rounded-[var(--safrah-radius)] bg-white p-6 text-center text-sm text-zinc-600 shadow-soft">
                لا توجد نتائج مطابقة للبحث.
              </div>
            ) : (
              <div ref={categoriesRef}>
                <SectionHeaderRow sectionId={undefined} title="Nearest" actionText="See All" builder={builder} builderEnabled={builderEnabled} />
                <div className="mt-4 space-y-6">
                  {filteredCategories.map((cat) => (
                    <section key={String(cat.id)} className="space-y-3">
                      <SectionHeaderRow sectionId={undefined} title={String(cat.name || "Category")} actionText="See All" builder={builder} builderEnabled={false} className="mb-2 mt-0" />
                      {renderCardRail(cat.items || [], cat.name)}
                    </section>
                  ))}
                </div>
              </div>
            )}
            <div ref={footerRef}><Footer tone="light" /></div>
          </>
        }
      />

      <div className="fixed inset-x-0 bottom-4 z-30 mx-auto w-full max-w-md px-3 sm:max-w-lg sm:px-4 lg:max-w-xl lg:px-5">
        <div className="mx-auto flex w-full max-w-sm items-center justify-between rounded-full px-6 py-3 text-white shadow-card" style={{ background: "var(--safrah-primary)" }}>
          {[
            { key: "home", target: "home", icon: "home" },
            { key: "popular", target: "popular", icon: "heart" },
            { key: "menu", target: "menu", icon: "cart" },
            { key: "account", target: "account", icon: "user" },
          ].map((item) => {
            const active = activeBottom === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => handleBottomNav(item)}
                className={cn(
                  "grid h-9 w-9 place-items-center rounded-full transition",
                  active ? "bg-white text-zinc-900" : "text-white/90 hover:bg-white/10",
                )}
                aria-label={item.key}
              >
                {item.icon === "home" ? (
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d="M3 10.5 12 4l9 6.5" /><path d="M6.5 9.5V20h11V9.5" /></svg>
                ) : item.icon === "heart" ? (
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" /></svg>
                ) : item.icon === "cart" ? (
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><circle cx="9" cy="20" r="1.6" /><circle cx="18" cy="20" r="1.6" /><path d="M3 4h2l2.1 11h11.7l1.6-7H7" /></svg>
                ) : (
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="4" /><path d="M4 20a8 8 0 0 1 16 0" /></svg>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
"use client";

import { useMemo, useRef, useState } from "react";
import { cn } from "../../components/ui/cn";
import EditableText from "../../components/menu/builder/EditableText";
import { useFlatItems } from "../_shared/hooks/useFlatItems";
import { useScrollSpy } from "../_shared/hooks/useScrollSpy";
import Hero from "../_shared/parts/Hero";
import Banner from "../_shared/parts/Banner";
import FeaturedGrid from "../_shared/parts/FeaturedGrid";
import CategoryList from "../_shared/parts/CategoryList";
import CategoryTabs from "../_shared/parts/CategoryTabs";
import Footer from "../_shared/parts/Footer";
import SectionsPipe from "../_shared/parts/SectionsPipe";
import SectionHeaderRow from "../_shared/parts/SectionHeaderRow";
import TemplateBottomNav from "../_shared/parts/TemplateBottomNav";
import { renderUniversalSection } from "../_shared/parts/renderUniversalSection";

/**
 * Fast Food Modern — mobile-ordering-inspired layout with playful rounded cards.
 *
 * @param {import('../_shared/propsContract').TemplateProps} props
 */
export default function FastFoodModernTemplate({ menu, categories, settings, runtime, builder }) {
  const builderEnabled = Boolean(builder?.enabled);
  const flat = useFlatItems(categories);
  const layout = String(settings?.layout || "grid");
  const layoutMode = String(settings?.layoutMode || "grid").toLowerCase();
  const categoryMode = String(settings?.categoryMode || "tabs").toLowerCase();
  const showImages = Boolean(settings?.showImages);
  const extras = settings?.extras && typeof settings.extras === "object" ? settings.extras : {};
  const globalBottomNav =
    settings?.bottomNav && typeof settings.bottomNav === "object" ? settings.bottomNav : {};

  const [query, setQuery] = useState("");
  const [activeBottom, setActiveBottom] = useState("home");
  const ids = (categories || []).map((c) => String(c.id));
  const { sectionRefs, activeId, scrollTo } = useScrollSpy(ids);
  const homeRef = useRef(null);
  const featuredRef = useRef(null);
  const categoriesRef = useRef(null);
  const footerRef = useRef(null);

  const filteredCategories = useMemo(() => {
    const q = String(query || "").trim().toLowerCase();
    if (!q) return categories || [];
    const out = [];
    for (const cat of categories || []) {
      const items = (cat?.items || []).filter((it) => String(it?.name || "").toLowerCase().includes(q));
      if (items.length > 0) out.push({ ...cat, items });
    }
    return out;
  }, [categories, query]);

  const searchEmpty = query && filteredCategories.length === 0;

  const computedLayout = layoutMode === "appfeed" ? "list" : layout;
  const computedCols = layoutMode === "cardscompact" ? 3 : 2;
  const tabsCategories = useMemo(() => {
    if (categoryMode !== "tabswithall") return filteredCategories;
    return [{ id: "__all__", name: "All", items: [] }, ...(filteredCategories || [])];
  }, [filteredCategories, categoryMode]);

  function smoothTo(ref, fallback = homeRef) {
    const target = ref?.current || fallback?.current || null;
    if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function navTargetToRef(target) {
    const t = String(target || "").toLowerCase();
    if (t === "hero" || t === "home") return homeRef;
    if (t === "featureditems" || t === "popular") return featuredRef;
    if (t === "categories" || t === "menu") return categoriesRef;
    if (t === "footer" || t === "account") return footerRef;
    return homeRef;
  }

  function handleBottomNav(event) {
    const key = typeof event === "string" ? event : String(event?.key || "");
    const target = typeof event === "string" ? event : String(event?.target || key);
    smoothTo(navTargetToRef(target), homeRef);
    setActiveBottom(key);
  }

  function resolveHeroConfig(section) {
    const sectionProps = section?.props && typeof section.props === "object" ? section.props : {};
    return {
      badge: String(sectionProps.badge || extras.heroBadge || "Quick bites"),
      title: String(sectionProps.title || extras.heroTitle || menu?.name || "Fast Food Modern"),
      subtitle: String(sectionProps.subtitle || extras.heroSubtitle || "Tap. Pick. Enjoy."),
      ctaLabel: String(sectionProps.ctaLabel || extras.heroCtaLabel || ""),
      ctaHref: String(sectionProps.ctaHref || extras.heroCtaHref || "").trim(),
      searchEnabled: Boolean(sectionProps.searchEnabled ?? extras.searchEnabled ?? false),
    };
  }

  function updateHeroValue(sectionId, patch) {
    if (!builderEnabled) return;
    if (sectionId) {
      builder?.updateSectionProps?.(sectionId, patch);
      return;
    }
    const next = { ...extras };
    if ("badge" in patch) next.heroBadge = String(patch.badge || "");
    if ("title" in patch) next.heroTitle = String(patch.title || "");
    if ("subtitle" in patch) next.heroSubtitle = String(patch.subtitle || "");
    if ("ctaLabel" in patch) next.heroCtaLabel = String(patch.ctaLabel || "");
    if ("ctaHref" in patch) next.heroCtaHref = String(patch.ctaHref || "");
    if ("searchEnabled" in patch) next.searchEnabled = Boolean(patch.searchEnabled);
    builder?.updateSettings?.({ extras: next });
  }

  function renderHero(section) {
    const sectionId = section?.id ? String(section.id) : undefined;
    const cfg = resolveHeroConfig(section);
    return (
      <div ref={homeRef} className="space-y-3">
        <div className="relative overflow-hidden rounded-[var(--safrah-radius)] bg-white p-2 shadow-card">
          <div className="absolute inset-0 opacity-95" style={{ background: "linear-gradient(145deg, var(--safrah-primary) 0%, var(--safrah-accent, var(--safrah-primary)) 100%)" }} />
          <div className="relative rounded-[calc(var(--safrah-radius)-6px)] bg-white/95 p-3">
            <Hero
              menu={menu}
              settings={settings}
              variant="split"
              tone="light"
              badge={cfg.badge}
              title={cfg.title}
              subtitle={cfg.subtitle}
              builder={builder}
              builderEnabled={builderEnabled}
              onCommitTitle={(v) => updateHeroValue(sectionId, { title: String(v || "") })}
              onCommitSubtitle={(v) => updateHeroValue(sectionId, { subtitle: String(v || "") })}
            />
          </div>
        </div>

        {(cfg.ctaLabel || builderEnabled) && (
          <div className="flex items-center justify-between gap-3 rounded-[var(--safrah-radius)] bg-white p-3 shadow-soft">
            <EditableText
              enabled={builderEnabled}
              value={cfg.ctaLabel || "Order now"}
              className="text-sm font-semibold text-zinc-800"
              onCommit={(v) => updateHeroValue(sectionId, { ctaLabel: String(v || "") })}
            />
            {cfg.ctaHref ? (
              <a
                href={cfg.ctaHref}
                className="inline-flex h-9 items-center justify-center rounded-full px-4 text-xs font-semibold text-white transition hover:opacity-95"
                style={{ background: "var(--safrah-primary)" }}
              >
                {cfg.ctaLabel || "Order now"}
              </a>
            ) : (
              <span className="text-xs text-zinc-500">Set CTA link to enable button</span>
            )}
          </div>
        )}

        {cfg.searchEnabled ? (
          <div className="rounded-[var(--safrah-radius)] bg-white p-3 shadow-soft">
            <div className="flex items-center gap-2">
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="ابحث عن صنف..."
                className="h-10 w-full rounded-full border border-zinc-200 px-4 text-sm outline-none transition focus:border-transparent focus:ring-2 focus:ring-[var(--safrah-primary)]"
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="h-10 rounded-full border border-zinc-200 px-3 text-xs font-semibold text-zinc-600 transition hover:bg-zinc-50"
                >
                  مسح
                </button>
              ) : null}
              <button
                type="button"
                className="grid h-10 w-10 place-items-center rounded-full text-white shadow-soft"
                style={{ background: "var(--safrah-primary)" }}
                aria-label="Filter options"
              >
                ≡
              </button>
            </div>
          </div>
        ) : null}
      </div>
    );
  }

  function renderSection(s) {
    if (s.type === "hero") return <div>{renderHero(s)}</div>;
    if (s.type === "banner") {
      return <Banner props={s.props} sectionId={s.id} builder={builder} builderEnabled={builderEnabled} tone="light" variant="soft" defaultTitle="Mobile deals" />;
    }
    if (String(s.type).toLowerCase() === "featureditems") {
      const listTitle = String(s?.props?.listTitle || "Popular Food");
      const listActionText = String(s?.props?.listActionText || "See All");
      return (
        <div ref={featuredRef}>
          <SectionHeaderRow
            sectionId={s.id}
            title={listTitle}
            actionText={listActionText}
            builder={builder}
            builderEnabled={builderEnabled}
          />
          <FeaturedGrid
            props={s.props}
            sectionId={s.id}
            flatItems={flat}
            settings={settings}
            runtime={runtime}
            builder={builder}
            builderEnabled={builderEnabled}
            tone="light"
            variant="card"
            cols={2}
            showImages={showImages}
            defaultTitle="Trending now"
          />
        </div>
      );
    }
    if (s.type === "categories") {
      const listTitle = String(s?.props?.listTitle || "Nearest");
      const listActionText = String(s?.props?.listActionText || "See All");
      const renderTabs = categoryMode !== "allonly";
      return (
        <div ref={categoriesRef}>
          <SectionHeaderRow
            sectionId={s.id}
            title={listTitle}
            actionText={listActionText}
            builder={builder}
            builderEnabled={builderEnabled}
          />
          {renderTabs ? (
            <CategoryTabs
              categories={tabsCategories}
              activeId={activeId}
              onSelect={(id) => {
                if (String(id) === "__all__") {
                  smoothTo(categoriesRef, homeRef);
                  return;
                }
                scrollTo(id);
              }}
              tone="light"
              className="mt-2"
            />
          ) : null}
          {searchEmpty ? (
            <div className="mt-4 rounded-[var(--safrah-radius)] bg-white p-6 text-center text-sm text-zinc-600 shadow-soft">
              لا توجد نتائج مطابقة للبحث.
            </div>
          ) : (
            <CategoryList
              categories={filteredCategories}
              settings={settings}
              runtime={runtime}
              sectionRefs={sectionRefs}
              tone="light"
              variant="card"
              layout={computedLayout}
              showImages={showImages}
              cols={computedCols}
            />
          )}
        </div>
      );
    }
    if (s.type === "footer") {
      return (
        <div ref={footerRef}>
          <Footer tone="light" />
        </div>
      );
    }
    return renderUniversalSection(s, {
      tone: "light",
      settings,
      runtime,
      builder,
      builderEnabled,
      categories: filteredCategories,
      activeCategoryId: activeId,
      onSelectCategory: scrollTo,
      flatItems: flat,
      bottomNavActiveKey: activeBottom,
      onBottomNavNavigate: handleBottomNav,
    });
  }

  return (
    <div className={cn("mx-auto w-full max-w-md px-3 pb-24 pt-4 sm:max-w-lg sm:px-4 lg:max-w-xl lg:px-5")}>
      <SectionsPipe
        sections={settings?.sections}
        renderSection={renderSection}
        builder={builder}
        fallback={
          <>
            {renderHero()}
            {searchEmpty ? (
              <div className="mt-4 rounded-[var(--safrah-radius)] bg-white p-6 text-center text-sm text-zinc-600 shadow-soft">
                لا توجد نتائج مطابقة للبحث.
              </div>
            ) : (
              <div ref={categoriesRef}>
                <SectionHeaderRow
                  sectionId={undefined}
                  title="Nearest"
                  actionText="See All"
                  builder={builder}
                  builderEnabled={builderEnabled}
                />
                {categoryMode !== "allonly" ? (
                  <CategoryTabs
                    categories={tabsCategories}
                    activeId={activeId}
                    onSelect={(id) => {
                      if (String(id) === "__all__") {
                        smoothTo(categoriesRef, homeRef);
                        return;
                      }
                      scrollTo(id);
                    }}
                    tone="light"
                    className="mt-2"
                  />
                ) : null}
                <CategoryList
                  categories={filteredCategories}
                  settings={settings}
                  runtime={runtime}
                  sectionRefs={sectionRefs}
                  tone="light"
                  variant="card"
                  layout={computedLayout}
                  showImages={showImages}
                  cols={computedCols}
                />
              </div>
            )}
            <div ref={footerRef}>
              <Footer tone="light" />
            </div>
          </>
        }
      />

      {globalBottomNav?.enabled ? (
        <TemplateBottomNav
          props={globalBottomNav}
          sectionId="globalBottomNav"
          builder={builder}
          builderEnabled={builderEnabled}
          activeKey={activeBottom}
          onNavigate={handleBottomNav}
          className="fixed inset-x-0 bottom-4 z-30 mx-auto w-full max-w-md px-3 sm:max-w-lg sm:px-4 lg:max-w-xl lg:px-5"
        />
      ) : null}
    </div>
  );
}
