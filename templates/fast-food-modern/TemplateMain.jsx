"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { cn } from "../../components/ui/cn";
import EditableText from "../../components/menu/builder/EditableText";
import { useFlatItems } from "../_shared/hooks/useFlatItems";
import { useScrollSpy } from "../_shared/hooks/useScrollSpy";
import { layoutFromSettings } from "../_shared/layoutFromSettings";
import { useTabsCategories } from "../_shared/hooks/useTabsCategories";
import Banner from "../_shared/parts/Banner";
import CategoryTabs from "../_shared/parts/CategoryTabs";
import CategoryItemsByLayout from "../_shared/parts/CategoryItemsByLayout";
import Footer from "../_shared/parts/Footer";
import SectionsPipe from "../_shared/parts/SectionsPipe";
import SectionHeaderRow from "../_shared/parts/SectionHeaderRow";
import NotificationsBell from "../_shared/parts/NotificationsBell";
import RestaurantProfileSheet from "../_shared/parts/RestaurantProfileSheet";
import OrderStatusSheet from "../_shared/parts/OrderStatusSheet";
import TemplateBottomNav from "../_shared/parts/TemplateBottomNav";
import { renderUniversalSection } from "../_shared/parts/renderUniversalSection";

export default function FastFoodModernTemplate({ menu, categories, settings, runtime, builder }) {
  const builderEnabled = Boolean(builder?.enabled);
  const flat = useFlatItems(categories);
  const categoryMode = String(settings?.categoryMode || "tabs").toLowerCase();
  const showImages = Boolean(settings?.showImages);
  const extras = settings?.extras && typeof settings.extras === "object" ? settings.extras : {};

  const [query, setQuery] = useState("");
  const [activeBottom, setActiveBottom] = useState("home");
  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const cartCount = Number(runtime?.cartCount || 0);
  const hasActiveOrder = Boolean(runtime?.lastOrderId);
  const bottomNavCfg =
    settings?.bottomNav && typeof settings.bottomNav === "object" ? settings.bottomNav : {};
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

  const { tabsCategories, showTabs } = useTabsCategories(filteredCategories, categoryMode);
  const layoutSig = useMemo(() => layoutFromSettings(settings), [settings]);

  const renderCardRail = useCallback(
    (items, categoryName) => (
      <CategoryItemsByLayout
        items={items || []}
        categoryName={categoryName}
        settings={settings}
        runtime={runtime}
        showImages={showImages}
        tone="light"
        effectiveLayout={layoutSig.effectiveLayout}
        cols={layoutSig.cols}
        isHorizontalRails={layoutSig.isHorizontalRails}
        isAppFeed={layoutSig.isAppFeed}
      />
    ),
    [
      settings,
      runtime,
      showImages,
      layoutSig.effectiveLayout,
      layoutSig.cols,
      layoutSig.isHorizontalRails,
      layoutSig.isAppFeed,
    ],
  );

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
    if (t === "menu" || t === "cart") {
      if (runtime?.orderingEnabled && runtime?.setCheckoutOpen) {
        runtime.setCheckoutOpen(true);
      } else {
        smoothTo(categoriesRef, featuredRef);
      }
    }
    if (t === "account" || t === "profile") {
      setProfileOpen(true);
    }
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
              <img src={String(settings.logo)} alt="" className="h-full w-full object-cover" />
            ) : (
              <div className="grid h-full w-full place-items-center text-xs font-semibold text-zinc-500">{String(menu?.name || "SF").slice(0, 2).toUpperCase()}</div>
            )}
          </div>
          <NotificationsBell
            tone="light"
            hasActive={hasActiveOrder}
            onClick={() => setNotificationsOpen(true)}
          />
        </div>
        <div className="space-y-1">
          <EditableText enabled={builderEnabled} value={head} className="text-[40px] leading-[1.02] font-black tracking-tight text-zinc-900" as="h1" onCommit={(v) => updateHeroValue(sectionId, { title: `${String(v || "").trim()} ${highlight}`.trim() })} />
          <div className="text-[40px] leading-[1.02] font-black tracking-tight" style={{ color: "var(--safrah-primary)" }}>{highlight}</div>
        </div>
        {cfg.searchEnabled ? (
          <div className="rounded-[var(--safrah-radius)] bg-white shadow-soft">
            <div className="flex items-center gap-3">
              <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search" className="h-11 w-full rounded-full bg-zinc-100 px-5 text-sm outline-none transition focus:ring-2 focus:ring-[var(--safrah-primary)]" />
              <button type="button" className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-white shadow-soft" style={{ background: "var(--safrah-primary)" }} aria-label="Filter options">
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
    if (s.type === "banner") return <Banner props={s.props} sectionId={s.id} builder={builder} builderEnabled={builderEnabled} tone="light" variant="soft" defaultTitle="Mobile deals" />;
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
          {showTabs ? (
            <CategoryTabs categories={tabsCategories} activeId={activeId} onSelect={(id) => (String(id) === "__all__" ? smoothTo(categoriesRef, homeRef) : scrollTo(id))} tone="light" className="mt-2" />
          ) : null}
          {searchEmpty ? (
            <div className="mt-4 rounded-[var(--safrah-radius)] bg-white p-6 text-center text-sm text-zinc-600 shadow-soft">لا توجد نتائج مطابقة للبحث.</div>
          ) : (
            <div className="mt-4 space-y-6">
              {filteredCategories.map((cat) => (
                <section key={String(cat.id)} ref={(el) => { if (el && sectionRefs?.current) sectionRefs.current.set(String(cat.id), el); }} className="space-y-3">
                  <SectionHeaderRow sectionId={s.id} title={String(cat.name || "Category")} actionText={listActionText} builder={builder} builderEnabled={false} className="mb-2 mt-0" />
                  {renderCardRail(cat.items || [], cat.name)}
                </section>
              ))}
            </div>
          )}
        </div>
      );
    }
    if (s.type === "footer") return <div ref={footerRef}><Footer tone="light" /></div>;
    return renderUniversalSection(s, { tone: "light", settings, runtime, builder, builderEnabled, categories: filteredCategories, activeCategoryId: activeId, onSelectCategory: scrollTo, flatItems: flat, bottomNavActiveKey: activeBottom, onBottomNavNavigate: handleBottomNav, bottomNavDisabled: true });
  }

  return (
    <div className={cn("relative mx-auto w-full max-w-md px-3 pb-24 pt-4 sm:max-w-lg sm:px-4 lg:max-w-xl lg:px-5")}>
      <SectionsPipe
        sections={settings?.sections}
        renderSection={renderSection}
        builder={builder}
        fallback={
          <>
            {renderHero()}
            {searchEmpty ? (
              <div className="mt-4 rounded-[var(--safrah-radius)] bg-white p-6 text-center text-sm text-zinc-600 shadow-soft">لا توجد نتائج مطابقة للبحث.</div>
            ) : (
              <div ref={categoriesRef}>
                <SectionHeaderRow sectionId={undefined} title="Nearest" actionText="See All" builder={builder} builderEnabled={builderEnabled} />
                <div className="mt-4 space-y-6">
                  {filteredCategories.map((cat) => (
                    <section
                      key={String(cat.id)}
                      className={cn("space-y-3", categoryMode === "nested" ? "border-s-2 border-zinc-200 ps-4 ms-1" : null)}
                    >
                      <SectionHeaderRow sectionId={undefined} title={String(cat.name || "Category")} actionText="See All" builder={builder} builderEnabled={false} className="mb-2 mt-0" />
                      <CategoryItemsByLayout
                        items={cat.items || []}
                        categoryName={cat.name}
                        settings={settings}
                        runtime={runtime}
                        showImages={showImages}
                        tone="light"
                        effectiveLayout={layoutSig.effectiveLayout}
                        cols={layoutSig.cols}
                        isHorizontalRails={layoutSig.isHorizontalRails}
                        isAppFeed={layoutSig.isAppFeed}
                      />
                    </section>
                  ))}
                </div>
              </div>
            )}
            <div ref={footerRef}><Footer tone="light" /></div>
          </>
        }
      />
      {bottomNavCfg.enabled !== false ? (
        <TemplateBottomNav
          props={{
            style: bottomNavCfg.style || "floating",
            items: [
              { id: "home", target: "home", icon: "home", label: "Home" },
              { id: "popular", target: "popular", icon: "heart", label: "Popular" },
              { id: "cart", target: "cart", icon: "cart", label: "Cart" },
              { id: "account", target: "account", icon: "user", label: "Profile" },
            ],
          }}
          activeKey={activeBottom}
          onNavigate={handleBottomNav}
          cartCount={cartCount}
          tone="light"
          contained={builderEnabled}
        />
      ) : null}

      <RestaurantProfileSheet
        open={profileOpen}
        onClose={() => setProfileOpen(false)}
        menu={menu}
        settings={settings}
        templateId="fast-food-modern"
      />
      <OrderStatusSheet
        open={notificationsOpen}
        onClose={() => setNotificationsOpen(false)}
        menu={menu}
        runtime={runtime}
      />
    </div>
  );
}
