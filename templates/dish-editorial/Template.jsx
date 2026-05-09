"use client";

import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { cn } from "../../components/ui/cn";
import EditableText from "../../components/menu/builder/EditableText";
import { useFlatItems } from "../_shared/hooks/useFlatItems";
import { useScrollSpy } from "../_shared/hooks/useScrollSpy";
import { useLocaleStore } from "../../store/localeStore";
import { useHydrationSafeLocale } from "../../lib/hooks/useHydrationSafeLocale";
import { useI18n } from "../../lib/i18n/useI18n";
import { formatPrice } from "../_shared/utils/formatPrice";
import { initials } from "../_shared/utils/initials";
import { hasItemCustomization } from "../_shared/utils/hasItemCustomization";
import Footer from "../_shared/parts/Footer";
import SectionsPipe from "../_shared/parts/SectionsPipe";
import SectionHeaderRow from "../_shared/parts/SectionHeaderRow";
import NotificationsBell from "../_shared/parts/NotificationsBell";
import RestaurantProfileSheet from "../_shared/parts/RestaurantProfileSheet";
import OrderStatusSheet from "../_shared/parts/OrderStatusSheet";
import SearchSheet from "../_shared/parts/SearchSheet";
import { renderUniversalSection } from "../_shared/parts/renderUniversalSection";
import { layoutFromSettings } from "../_shared/layoutFromSettings";
import TemplateBottomNav from "../_shared/parts/TemplateBottomNav";

const SPRING_SOFT = { type: "spring", stiffness: 420, damping: 32, mass: 0.85 };
const EASE_OUT = [0.22, 1, 0.36, 1];

/**
 * Dish Editorial (DishPress) — minimal black-and-white editorial template.
 *
 * @param {import('../_shared/propsContract').TemplateProps} props
 */
export default function DishEditorialTemplate({ menu, categories, settings, runtime, builder }) {
  const { t } = useI18n();
  const builderEnabled = Boolean(builder?.enabled);
  const flat = useFlatItems(categories);
  const storeLocale = useLocaleStore((s) => s.locale);
  const locale = useHydrationSafeLocale(storeLocale);
  const reduceMotion = useReducedMotion();

  const categoryMode = String(settings?.categoryMode || "tabswithall").toLowerCase();
  const showImages = Boolean(settings?.showImages ?? true);
  const layoutSig = useMemo(() => layoutFromSettings(settings), [settings]);
  const showPills = categoryMode !== "allonly";
  const extras = settings?.extras && typeof settings.extras === "object" ? settings.extras : {};
  const bottomNavCfg =
    settings?.bottomNav && typeof settings.bottomNav === "object" ? settings.bottomNav : {};
  const tone = String(extras.tone || "light").toLowerCase() === "dark" ? "dark" : "light";
  const isDark = tone === "dark";

  const [activeBottom, setActiveBottom] = useState("home");
  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [activePill, setActivePill] = useState("__all__");
  /** When true, pill row stays on "All" while scrolling; spy does not override. */
  const [browseAll, setBrowseAll] = useState(true);
  const [flashItemId, setFlashItemId] = useState("");
  const [addedItemId, setAddedItemId] = useState("");

  const cartCount = Number(runtime?.cartCount || 0);
  const hasActiveOrder = Boolean(runtime?.lastOrderId);

  const ids = (categories || []).map((c) => String(c.id));
  const { sectionRefs, activeId, scrollTo } = useScrollSpy(ids);

  const homeRef = useRef(null);
  const categoriesRef = useRef(null);
  const footerRef = useRef(null);
  const pillScrollRef = useRef(null);
  const pillBtnRefs = useRef(new Map());

  const visibleCategories = useMemo(() => {
    if (categoryMode === "allonly") return categories || [];
    if (activePill === "__all__") return categories || [];
    return (categories || []).filter((c) => String(c.id) === String(activePill));
  }, [categories, activePill, categoryMode]);

  const pillCategories = useMemo(() => {
    if (!showPills) return [];
    const base = (categories || []).map((c) => ({ id: String(c.id), name: String(c.name || "") }));
    if (categoryMode !== "tabswithall") return base;
    return [{ id: "__all__", name: t("dishEditorial.all") }, ...base];
  }, [categories, categoryMode, t, showPills]);

  const sectionTitle = useMemo(() => {
    if (activePill === "__all__") return t("dishEditorial.all");
    const found = (categories || []).find((c) => String(c.id) === String(activePill));
    return String(found?.name || t("dishEditorial.all"));
  }, [activePill, categories, t]);

  useEffect(() => {
    if (browseAll || activePill === "__all__") return;
    if (!activeId) return;
    if (String(activeId) !== String(activePill)) {
      setActivePill(String(activeId));
    }
  }, [activeId, activePill, browseAll]);

  useEffect(() => {
    const el = pillBtnRefs.current.get(String(activePill));
    if (!el || !pillScrollRef.current) return;
    el.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", inline: "center", block: "nearest" });
  }, [activePill, reduceMotion]);

  useEffect(() => {
    if (!flashItemId) return undefined;
    const id = window.setTimeout(() => setFlashItemId(""), 900);
    return () => window.clearTimeout(id);
  }, [flashItemId]);

  function smoothTo(ref, fallback) {
    const target = ref?.current || fallback?.current || null;
    if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function handleBottomNav(key) {
    const k = String(key || "").toLowerCase();
    if (k === "home") smoothTo(homeRef);
    else if (k === "search") setSearchOpen(true);
    else if (k === "cart") {
      if (runtime?.orderingEnabled && runtime?.setCheckoutOpen) runtime.setCheckoutOpen(true);
      else smoothTo(categoriesRef, homeRef);
    } else if (k === "restaurant") setProfileOpen(true);
    setActiveBottom(k);
  }

  function handlePrimaryCta() {
    if (cartCount > 0 && runtime?.setCheckoutOpen) {
      runtime.setCheckoutOpen(true);
      return;
    }
    smoothTo(categoriesRef, homeRef);
  }

  function handleAddItem(item) {
    if (!runtime || !item) return;
    if (typeof runtime.itemNeedsConfig === "function" && runtime.itemNeedsConfig(item)) {
      runtime.openCustomize?.(String(item.id));
      return;
    }
    if (hasItemCustomization(item)) {
      runtime.openCustomize?.(String(item.id));
      return;
    }
    runtime.addToCart?.(String(item.id));
    setAddedItemId(String(item.id));
    window.setTimeout(() => setAddedItemId(""), 550);
  }

  function handleSearchSelect(item) {
    if (!item) return;
    const cat = (categories || []).find((c) =>
      (c.items || []).some((it) => String(it.id) === String(item.id)),
    );
    if (cat) {
      setBrowseAll(true);
      setActivePill("__all__");
      setFlashItemId(String(item.id));
      setTimeout(() => scrollTo(String(cat.id)), 50);
    }
  }

  const rootBg = isDark ? "bg-zinc-950 text-zinc-50" : "bg-white text-zinc-900";
  const cardBg = isDark ? "bg-zinc-900 border border-white/10" : "bg-white border border-zinc-200";
  const mutedText = isDark ? "text-white/65" : "text-zinc-600";
  const labelText = isDark ? "text-white/55" : "text-zinc-500";
  const ctaBg = isDark ? "bg-white text-zinc-900" : "bg-zinc-950 text-white";

  const heroContainer = reduceMotion
    ? { hidden: {}, visible: { transition: { staggerChildren: 0 } } }
    : { hidden: {}, visible: { transition: { staggerChildren: 0.09, delayChildren: 0.04 } } };

  const heroItem = reduceMotion
    ? { hidden: { opacity: 1, y: 0 }, visible: { opacity: 1, y: 0 } }
    : { hidden: { opacity: 0, y: 22 }, visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: EASE_OUT } } };

  function renderHeader() {
    return (
      <motion.header
        initial={reduceMotion ? false : { opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={reduceMotion ? { duration: 0 } : { duration: 0.45, ease: EASE_OUT }}
        className={cn("flex items-center justify-between gap-3 pt-2", "ltr:pl-0 rtl:pr-0")}
      >
        <div className="flex items-center gap-2">
          <motion.div
            className={cn("h-9 w-9 overflow-hidden rounded-full", isDark ? "bg-white/10" : "bg-zinc-100")}
            whileHover={reduceMotion ? undefined : { scale: 1.04 }}
            whileTap={reduceMotion ? undefined : { scale: 0.97 }}
          >
            {settings?.logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={String(settings.logo)} alt="" className="h-full w-full object-cover" />
            ) : (
              <div className="grid h-full w-full place-items-center text-[10px] font-bold">
                {String(menu?.name || "S").slice(0, 2).toUpperCase()}
              </div>
            )}
          </motion.div>
          <div className="text-2xl font-semibold leading-none tracking-tight">
            {String(menu?.name || "Dish")}
          </div>
        </div>
        <div className="flex items-center gap-2">
          {hasActiveOrder ? (
            <NotificationsBell tone={tone} hasActive onClick={() => setNotificationsOpen(true)} />
          ) : null}
          <motion.button
            type="button"
            onClick={() => setProfileOpen(true)}
            aria-label={t("dishEditorial.header.menu")}
            whileTap={reduceMotion ? undefined : { scale: 0.94 }}
            className={cn(
              "grid h-10 w-10 place-items-center rounded-full",
              isDark ? "text-white hover:bg-white/10" : "text-zinc-900 hover:bg-zinc-100",
            )}
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M4 7h16" />
              <path d="M4 12h16" />
              <path d="M4 17h16" />
            </svg>
          </motion.button>
        </div>
      </motion.header>
    );
  }

  function renderHero(section) {
    const sectionId = section?.id ? String(section.id) : undefined;
    const sectionProps = section?.props && typeof section.props === "object" ? section.props : {};
    const title = String(sectionProps.title || extras.heroTitle || "Delicious Food Is Waiting");
    const subtitle = String(sectionProps.subtitle || extras.heroSubtitle || "");
    const ctaLabel = String(sectionProps.ctaLabel || extras.heroCtaLabel || "Order now");

    function commit(patch) {
      if (!builderEnabled) return;
      if (sectionId) {
        builder?.updateSectionProps?.(sectionId, patch);
        return;
      }
      const next = { ...extras };
      if ("title" in patch) next.heroTitle = String(patch.title || "");
      if ("subtitle" in patch) next.heroSubtitle = String(patch.subtitle || "");
      if ("ctaLabel" in patch) next.heroCtaLabel = String(patch.ctaLabel || "");
      builder?.updateSettings?.({ extras: next });
    }

    return (
      <div ref={homeRef} className="space-y-6 pt-6">
        <motion.div className="space-y-6" variants={heroContainer} initial="hidden" animate="visible">
          <div className="space-y-3 text-center">
            <motion.div variants={heroItem}>
              <EditableText
                enabled={builderEnabled}
                value={title}
                as="h1"
                className="mx-auto max-w-[18ch] text-[40px] font-semibold leading-[1.04] tracking-tight sm:max-w-none sm:text-[48px]"
                onCommit={(v) => commit({ title: String(v || "") })}
              />
            </motion.div>
            {subtitle || builderEnabled ? (
              <motion.div variants={heroItem}>
                <EditableText
                  enabled={builderEnabled}
                  value={subtitle}
                  className={cn("mx-auto max-w-md text-sm leading-relaxed", mutedText)}
                  onCommit={(v) => commit({ subtitle: String(v || "") })}
                />
              </motion.div>
            ) : null}
          </div>
          <motion.div variants={heroItem}>
            {builderEnabled ? (
              <motion.div
                role="button"
                tabIndex={0}
                onClick={handlePrimaryCta}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handlePrimaryCta();
                  }
                }}
                whileHover={reduceMotion ? undefined : { scale: 1.01 }}
                whileTap={reduceMotion ? undefined : { scale: 0.98 }}
                transition={SPRING_SOFT}
                className={cn(
                  "group flex h-14 w-full cursor-pointer items-center justify-center rounded-2xl text-sm font-extrabold uppercase tracking-[0.18em]",
                  "shadow-lg shadow-zinc-900/10 outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/25 focus-visible:ring-offset-2",
                  isDark ? "focus-visible:ring-offset-zinc-950" : "focus-visible:ring-offset-white",
                  ctaBg,
                )}
              >
                <EditableText
                  enabled={builderEnabled}
                  value={ctaLabel}
                  className="inline-block"
                  onCommit={(v) => commit({ ctaLabel: String(v || "") })}
                />
              </motion.div>
            ) : (
              <motion.button
                type="button"
                onClick={handlePrimaryCta}
                whileHover={reduceMotion ? undefined : { scale: 1.01 }}
                whileTap={reduceMotion ? undefined : { scale: 0.98 }}
                transition={SPRING_SOFT}
                className={cn(
                  "group flex h-14 w-full items-center justify-center rounded-2xl text-sm font-extrabold uppercase tracking-[0.18em]",
                  "shadow-lg shadow-zinc-900/10 outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/25 focus-visible:ring-offset-2",
                  isDark ? "focus-visible:ring-offset-zinc-950" : "focus-visible:ring-offset-white",
                  ctaBg,
                )}
              >
                <span>{ctaLabel}</span>
              </motion.button>
            )}
          </motion.div>
        </motion.div>
      </div>
    );
  }

  function renderPills() {
    if (!showPills || pillCategories.length === 0) return null;
    return (
      <div
        ref={pillScrollRef}
        className={cn(
          "flex snap-x snap-mandatory gap-2 overflow-x-auto py-2",
          "[-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
        )}
      >
        {pillCategories.map((p) => {
          const active = String(activePill) === String(p.id);
          return (
            <motion.button
              key={p.id}
              ref={(el) => {
                if (el) pillBtnRefs.current.set(String(p.id), el);
                else pillBtnRefs.current.delete(String(p.id));
              }}
              type="button"
              layout
              onClick={() => {
                const id = String(p.id);
                if (id === "__all__") {
                  setBrowseAll(true);
                  setActivePill("__all__");
                } else {
                  setBrowseAll(false);
                  setActivePill(id);
                  setTimeout(() => scrollTo(id), 30);
                }
              }}
              whileTap={reduceMotion ? undefined : { scale: 0.96 }}
              transition={SPRING_SOFT}
              className={cn(
                "shrink-0 snap-start rounded-full border px-5 py-2.5 text-xs font-extrabold uppercase tracking-[0.16em]",
                active
                  ? isDark
                    ? "border-white bg-white text-zinc-900"
                    : "border-zinc-900 bg-zinc-900 text-white"
                  : isDark
                    ? "border-white/25 text-white/75 hover:border-white/45 hover:text-white"
                    : "border-zinc-300 text-zinc-700 hover:border-zinc-400 hover:text-zinc-900",
              )}
            >
              {p.name}
            </motion.button>
          );
        })}
      </div>
    );
  }

  function renderCard(item, categoryName, listIndex) {
    const orderingEnabled = Boolean(runtime?.orderingEnabled);
    const customizable = hasItemCustomization(item);
    const unavailable = !item?.available;
    const isFlash = String(flashItemId) === String(item.id);
    const isAdded = String(addedItemId) === String(item.id);

    return (
      <motion.div
        key={String(item.id)}
        layout={!reduceMotion}
        initial={reduceMotion ? false : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={
          reduceMotion
            ? { duration: 0 }
            : { delay: Math.min(listIndex * 0.045, 0.35), duration: 0.45, ease: EASE_OUT }
        }
        whileHover={reduceMotion || unavailable ? undefined : { y: -2, transition: { duration: 0.2 } }}
        className={cn(
          "flex items-center gap-3 rounded-2xl p-3 shadow-soft",
          cardBg,
          unavailable ? "opacity-60" : null,
          isFlash ? "ring-2 ring-zinc-900/30 ring-offset-2 dark:ring-white/40 dark:ring-offset-zinc-950" : null,
        )}
      >
        {showImages ? (
          <motion.div
            className={cn("h-20 w-20 shrink-0 overflow-hidden rounded-xl", isDark ? "bg-white/5" : "bg-zinc-100")}
            whileHover={reduceMotion ? undefined : { scale: 1.03 }}
            transition={SPRING_SOFT}
          >
            {item.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={String(item.image)} alt="" className="h-full w-full object-cover" loading="lazy" />
            ) : (
              <div className="grid h-full w-full place-items-center text-sm font-semibold opacity-60">
                {initials(item.name)}
              </div>
            )}
          </motion.div>
        ) : null}
        <div className="min-w-0 flex-1">
          <div className="text-base font-semibold leading-tight">{item.name}</div>
          {item.description ? (
            <div className={cn("mt-0.5 line-clamp-2 text-xs leading-snug", mutedText)}>
              {item.description}
            </div>
          ) : categoryName ? (
            <div className={cn("mt-0.5 text-[10px] uppercase tracking-wider", labelText)}>
              {categoryName}
            </div>
          ) : null}
          <div className="mt-1 text-sm font-extrabold">
            {formatPrice(item.price, settings, locale)}
          </div>
        </div>
        {orderingEnabled && !unavailable ? (
          <motion.button
            type="button"
            onClick={() => handleAddItem(item)}
            aria-label={customizable ? "Customize" : "Add"}
            whileTap={reduceMotion ? undefined : { scale: 0.9 }}
            className={cn(
              "grid h-11 w-11 shrink-0 place-items-center rounded-full text-base font-bold",
              isDark ? "bg-white text-zinc-900" : "bg-zinc-900 text-white",
            )}
          >
            <AnimatePresence mode="wait" initial={false}>
              {isAdded && !customizable ? (
                <motion.span
                  key="check"
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.5 }}
                  transition={{ duration: 0.2 }}
                  className="text-lg leading-none"
                >
                  ✓
                </motion.span>
              ) : (
                <motion.span
                  key="plus"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.15 }}
                >
                  +
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>
        ) : null}
      </motion.div>
    );
  }

  function renderCategoriesBlock() {
    let listIndex = 0;
    return (
      <div ref={categoriesRef} className="space-y-4 pt-2">
        {renderPills()}
        <SectionHeaderRow
          sectionId={undefined}
          title={sectionTitle}
          builder={builder}
          builderEnabled={false}
          className="mb-2 mt-2"
        />
        <div className="space-y-3">
          {visibleCategories.map((cat) => (
            <section
              key={String(cat.id)}
              ref={(el) => {
                if (el && sectionRefs?.current) sectionRefs.current.set(String(cat.id), el);
              }}
              className={cn(
                "space-y-3",
                categoryMode === "nested" ? "border-s-2 border-zinc-200 ps-4 ms-1 dark:border-white/20" : null,
              )}
            >
              {activePill === "__all__" || categoryMode === "allonly" ? (
                <motion.div
                  initial={reduceMotion ? false : { opacity: 0, x: -8 }}
                  whileInView={reduceMotion ? undefined : { opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{ duration: 0.4, ease: EASE_OUT }}
                  className={cn("pt-2 text-2xl font-semibold tracking-tight")}
                >
                  {cat.name}
                </motion.div>
              ) : null}
              <div
                className={cn(
                  layoutSig.isHorizontalRails &&
                    "flex flex-row flex-nowrap gap-[var(--safrah-space)] overflow-x-auto pb-1 snap-x snap-mandatory [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
                  !layoutSig.isHorizontalRails &&
                    layoutSig.effectiveLayout === "grid" &&
                    (layoutSig.cols >= 3
                      ? "grid grid-cols-1 gap-[var(--safrah-space)] sm:grid-cols-2 lg:grid-cols-3"
                      : "grid grid-cols-1 gap-[var(--safrah-space)] md:grid-cols-2"),
                  !layoutSig.isHorizontalRails &&
                    layoutSig.effectiveLayout !== "grid" &&
                    "flex flex-col gap-[var(--safrah-space)]",
                )}
              >
                {(cat.items || []).map((it) => {
                  const idx = listIndex;
                  listIndex += 1;
                  const card = renderCard(it, cat.name, idx);
                  return layoutSig.isHorizontalRails ? (
                    <div key={String(it.id)} className="snap-start shrink-0 w-[min(260px,82vw)]">
                      {card}
                    </div>
                  ) : (
                    <Fragment key={String(it.id)}>{card}</Fragment>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      </div>
    );
  }

  function renderSection(s) {
    if (s.type === "hero") return renderHero(s);
    if (s.type === "categories") return renderCategoriesBlock();
    if (s.type === "footer")
      return (
        <div ref={footerRef}>
          <Footer tone={tone} />
        </div>
      );
    return renderUniversalSection(s, {
      tone,
      settings,
      runtime,
      builder,
      builderEnabled,
      categories,
      activeCategoryId: activeId,
      onSelectCategory: scrollTo,
      flatItems: flat,
      bottomNavActiveKey: activeBottom,
      onBottomNavNavigate: ({ key }) => handleBottomNav(key),
      bottomNavDisabled: true,
    });
  }

  return (
    <div
      className={cn(
        "relative mx-auto w-full max-w-md px-4 pb-32 pt-3 sm:max-w-lg sm:px-5 lg:max-w-xl",
        rootBg,
      )}
    >
      {renderHeader()}

      <SectionsPipe
        sections={settings?.sections}
        renderSection={renderSection}
        builder={builder}
        fallback={
          <>
            {renderHero()}
            {renderCategoriesBlock()}
            <div ref={footerRef}>
              <Footer tone={tone} />
            </div>
          </>
        }
      />

      {bottomNavCfg.enabled !== false ? (
        <TemplateBottomNav
          props={{
            style: bottomNavCfg.style || "docked",
            items: [
              { id: "home", target: "home", icon: "home", label: t("dishEditorial.nav.home") },
              { id: "search", target: "search", icon: "search", label: t("dishEditorial.nav.search") },
              { id: "cart", target: "cart", icon: "cart", label: t("dishEditorial.nav.cart") },
              { id: "restaurant", target: "restaurant", icon: "user", label: t("dishEditorial.nav.restaurant") },
            ],
          }}
          activeKey={activeBottom}
          onNavigate={({ key }) => handleBottomNav(key)}
          cartCount={cartCount}
          tone={tone}
          contained={builderEnabled}
        />
      ) : null}

      <RestaurantProfileSheet
        open={profileOpen}
        onClose={() => setProfileOpen(false)}
        menu={menu}
        settings={settings}
        templateId="dish-editorial"
      />
      <OrderStatusSheet
        open={notificationsOpen}
        onClose={() => setNotificationsOpen(false)}
        menu={menu}
        runtime={runtime}
      />
      <SearchSheet
        open={searchOpen}
        onClose={() => {
          setSearchOpen(false);
          setActiveBottom("home");
        }}
        flatItems={flat}
        settings={settings}
        runtime={runtime}
        onSelect={handleSearchSelect}
      />
    </div>
  );
}
