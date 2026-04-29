"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { gsap, registerLandingGsap } from "../../lib/landing/gsapClient";
import { BeforeAfterSection } from "./BeforeAfterSection";
import { LandingFooter } from "./LandingFooter";
import { LanguageToggle } from "../ui/LanguageToggle";
import { useI18n } from "../../lib/i18n/useI18n";

const heroHighlights = [
  { en: "Launch in one day", ar: "أطلق خلال يوم واحد" },
  { en: "Update prices instantly", ar: "حدّث الأسعار فوراً" },
  { en: "Take cleaner orders", ar: "استقبل طلبات أوضح" },
];

const proof = [
  { label: { en: "Setup time", ar: "وقت الإعداد" }, value: { en: "10 minutes", ar: "10 دقائق" } },
  { label: { en: "Price updates", ar: "تحديث الأسعار" }, value: { en: "Instant", ar: "فوري" } },
  { label: { en: "Ordering flow", ar: "رحلة الطلب" }, value: { en: "QR to checkout", ar: "من QR إلى الطلب" } },
];

const stepFlow = [
  {
    id: "1",
    title: { en: "Build your menu", ar: "ابنِ قائمتك" },
    detail: { en: "Add categories, dishes, prices, and photos in one clean dashboard.", ar: "أضف التصنيفات والأطباق والأسعار والصور من لوحة واحدة واضحة." },
  },
  {
    id: "2",
    title: { en: "Share your QR menu", ar: "شارك QR القائمة" },
    detail: { en: "Send one link or print one QR code so guests open the menu instantly.", ar: "شارك رابط واحد أو اطبع QR واحد حتى يفتح الزبون القائمة فوراً." },
  },
  {
    id: "3",
    title: { en: "Receive better orders", ar: "استقبل طلبات أفضل" },
    detail: { en: "Guests browse faster, order with less confusion, and staff stay in control.", ar: "الزبائن يتصفحون أسرع ويطلبون بوضوح أكبر ويبقى الفريق مسيطراً." },
  },
];

const previewTabs = [
  {
    id: "dashboard",
    label: { en: "Dashboard", ar: "لوحة التحكم" },
    title: { en: "Track performance and menu health", ar: "تابع الأداء وحالة القائمة" },
    description: { en: "See visits, top items, and recent updates in a single overview.", ar: "شاهد الزيارات والأصناف الأفضل وآخر التحديثات في شاشة واحدة." },
  },
  {
    id: "menu",
    label: { en: "Menu", ar: "القائمة" },
    title: { en: "Edit your menu with clear structure", ar: "عدّل القائمة بهيكل واضح" },
    description: { en: "Organize categories and items, then publish changes instantly.", ar: "رتّب التصنيفات والأصناف ثم انشر التحديث فوراً." },
  },
  {
    id: "orders",
    label: { en: "Orders", ar: "الطلبات" },
    title: { en: "Keep service flow under control", ar: "حافظ على سير الخدمة" },
    description: { en: "Review incoming requests and reduce confusion during busy shifts.", ar: "راجع الطلبات الواردة وقلّل الضغط وقت الذروة." },
  },
];

const solutionRows = [
  {
    problem: { en: "WhatsApp orders get messy fast", ar: "طلبات الواتساب تصير فوضى بسرعة" },
    solution: { en: "Give customers one clear menu and route orders into one organized flow.", ar: "أعطِ الزبون قائمة واضحة وخلي الطلبات تدخل في مسار منظم واحد." },
  },
  {
    problem: { en: "Printed menus go out of date", ar: "القوائم الورقية تتقادم بسرعة" },
    solution: { en: "Change prices, hide sold-out items, and publish updates instantly.", ar: "غيّر الأسعار وأخفِ الأصناف النافدة وانشر التحديث فوراً." },
  },
  {
    problem: { en: "Customers take too long to decide", ar: "الزبون يتأخر في اتخاذ القرار" },
    solution: { en: "A cleaner mobile menu helps guests find bestsellers and order faster.", ar: "القائمة الواضحة على الجوال تساعد الزبون يلاقي الأفضل ويطلب أسرع." },
  },
];

const featureCards = [
  {
    title: { en: "QR menus that actually look premium", ar: "قوائم QR بشكل احترافي" },
    body: { en: "Turn one simple link into a menu your guests trust on the first tap.", ar: "حوّل رابطاً واحداً إلى قائمة يشعر الزبون بالثقة فيها من أول ضغطة." },
  },
  {
    title: { en: "Instant updates during busy hours", ar: "تحديثات فورية وقت الزحمة" },
    body: { en: "Change price, stock, or featured dishes without reprinting anything.", ar: "غيّر السعر أو التوفر أو الأصناف المميزة بدون إعادة طباعة أي شيء." },
  },
  {
    title: { en: "A dashboard your team can use fast", ar: "لوحة سهلة لفريقك" },
    body: { en: "Keep owners and cashiers aligned with one simple operational view.", ar: "خلّي المالك والكاشير على نفس الصفحة من خلال لوحة تشغيل واضحة." },
  },
];

const statusCycle = [
  { en: "Preparing", ar: "قيد التحضير" },
  { en: "Ready", ar: "جاهز" },
  { en: "Out for table", ar: "في طريقه للطاولة" },
];
const trustedBrands = ["Nusr-et", "Hilton", "Cafe Sanuki", "TEN 11 Coffee", "Imperio", "DCO Hotels"];
const impactStats = [
  { label: { en: "Weekly time saved", ar: "وقت موفّر أسبوعياً" }, value: { en: "Up to 6 hours", ar: "حتى 6 ساعات" } },
  { label: { en: "Potential sales uplift", ar: "تحسن مبيعات محتمل" }, value: { en: "15-30%", ar: "15-30%" } },
  { label: { en: "Setup speed", ar: "سرعة الإعداد" }, value: { en: "Same day", ar: "نفس اليوم" } },
];
const demoFlowSteps = [
  { id: 0, en: "Create menu", ar: "إنشاء القائمة" },
  { id: 1, en: "Generate QR", ar: "إنشاء QR" },
  { id: 2, en: "Customer interaction", ar: "تفاعل الزبون" },
  { id: 3, en: "Order received", ar: "استلام الطلب" },
  { id: 4, en: "Dashboard updates", ar: "تحديثات اللوحة" },
];

function HeroProductVisual({ liveOrders, liveStatus, menuPrice, isAr, demoStep }) {
  const popularItems = isAr
    ? [
        ["برغر ترفل", "$12.5", "42 طلب"],
        ["باول دجاج سبايسي", menuPrice, "29 طلب"],
        ["ليمون نعناع", "$3.75", "18 طلب"],
      ]
    : [
        ["Truffle Burger", "$12.5", "42 orders"],
        ["Spicy Chicken Bowl", menuPrice, "29 orders"],
        ["Mint Lemonade", "$3.75", "18 orders"],
      ];

  const mobileItems = isAr
    ? [
        ["سلايدر لحم", "$6.0"],
        ["سلطة أفوكادو", "$7.5"],
      ]
    : [
        ["Beef Slider", "$6.0"],
        ["Avocado Salad", "$7.5"],
      ];

  return (
    <div className="group relative">
      <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-[0_8px_24px_rgba(0,0,0,0.06)] transition duration-300 group-hover:scale-[1.01]">
        <div className="mb-3 flex items-center justify-between">
          <p className="text-xs font-medium text-zinc-500">{isAr ? "لوحة طاولة" : "Tawlah Dashboard"}</p>
          <span className="rounded-full bg-emerald-50 px-2 py-1 text-[11px] font-medium text-emerald-700">
            {isAr ? "مباشر" : "Live"}
          </span>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-lg border border-zinc-300 bg-zinc-100 p-3">
            <p className="text-xs text-zinc-500">{isAr ? "طلبات اليوم" : "Today orders"}</p>
            <p className="mt-1 text-lg font-semibold text-zinc-900">{liveOrders}</p>
            <p className="mt-1 text-[11px] text-zinc-500">{isAr ? "تحديث الآن" : "Updated just now"}</p>
          </div>
          <div className="rounded-lg border border-zinc-200 p-3">
            <p className="text-xs text-zinc-500">{isAr ? "متوسط التحضير" : "Avg prep"}</p>
            <p className="mt-1 text-lg font-semibold text-zinc-900">11m</p>
          </div>
          <div className="rounded-lg border border-zinc-200 p-3">
            <p className="text-xs text-zinc-500">{isAr ? "الحالة" : "Status"}</p>
            <p className="mt-1 text-sm font-semibold text-zinc-900">{liveStatus}</p>
          </div>
        </div>
        <div className="mt-4 rounded-lg border border-zinc-200 p-3">
          <p className="text-xs text-zinc-500">{isAr ? "الأصناف الأكثر طلباً" : "Popular items"}</p>
          <div className="mt-3 space-y-2">
            {popularItems.map((item) => (
              <div key={item[0]} className="flex items-center justify-between rounded-md bg-zinc-50 px-2 py-1.5 text-xs">
                <span className="text-zinc-700">{item[0]}</span>
                <span className="text-zinc-500">{item[1]}</span>
                <span className="text-zinc-400">{item[2]}</span>
              </div>
            ))}
          </div>
          <div className="mt-2 flex items-center justify-between rounded-md border border-zinc-200 bg-white px-2 py-1.5 text-[11px]">
            <span className="text-zinc-600">{isAr ? `طلب جديد #${liveOrders + 260}` : `New order #${liveOrders + 260}`}</span>
            <span className="rounded-full bg-emerald-50 px-1.5 py-0.5 text-emerald-700">{liveStatus}</span>
          </div>
        </div>
      </div>

      <div
        data-hero-float-card
        className="absolute -bottom-5 -left-5 w-48 rounded-xl border border-zinc-200 bg-white p-3 shadow-[0_8px_20px_rgba(0,0,0,0.08)] transition duration-300 group-hover:shadow-[0_12px_26px_rgba(0,0,0,0.12)]"
      >
        <p className="text-[11px] text-zinc-500">{isAr ? "معاينة منيو الجوال" : "Mobile menu preview"}</p>
        <div className="mt-2 rounded-lg border border-zinc-200 p-2">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-medium text-zinc-800">{isAr ? "الغداء" : "Lunch"}</span>
            <span className="text-zinc-500">{isAr ? "12 صنف" : "12 items"}</span>
          </div>
          <div className="mt-2 space-y-1.5">
            {mobileItems.map((item) => (
              <div key={item[0]} className="flex items-center justify-between rounded bg-zinc-50 px-2 py-1 text-[10px]">
                <span className="text-zinc-700">{item[0]}</span>
                <span className="text-zinc-500">{item[1]}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="absolute -right-3 top-4 w-44 space-y-2">
        <div className={`rounded-lg border border-zinc-200 bg-white px-2 py-1.5 text-[11px] transition duration-500 ${demoStep >= 0 ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"}`}>
          {isAr ? "تمت إضافة: باول دجاج سبايسي" : "Added: Spicy Chicken Bowl"}
        </div>
        <div className={`rounded-lg border border-zinc-200 bg-white px-2 py-1.5 text-[11px] transition duration-500 ${demoStep >= 1 ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"}`}>
          {isAr ? "تم إنشاء QR ومشاركته" : "QR generated and shared"}
        </div>
        <div className={`rounded-lg border border-zinc-200 bg-white px-2 py-1.5 text-[11px] transition duration-500 ${demoStep >= 2 ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"}`}>
          {isAr ? "عميل جديد فتح المنيو" : "Customer opened menu"}
        </div>
      </div>
    </div>
  );
}

function StepVisual({ stepId, liveStatus, menuPrice, lastUpdated, liveOrders, isAr, isActive }) {
  if (stepId === "1") {
    return (
      <div className={`rounded-lg border bg-white p-3 transition ${isActive ? "border-emerald-300" : "border-zinc-200"}`}>
        <p className="text-[11px] text-zinc-500">{isAr ? "منشئ القائمة" : "Menu builder"}</p>
        <div className="mt-2 space-y-1.5">
          <div className="rounded bg-zinc-50 px-2 py-1 text-[11px] text-zinc-700">Burgers</div>
          <div className="rounded bg-zinc-50 px-2 py-1 text-[11px] text-zinc-700">Main dishes</div>
          <div className="rounded bg-zinc-50 px-2 py-1 text-[11px] text-zinc-700">Drinks</div>
        </div>
        <div className="mt-2 flex items-center justify-between rounded border border-zinc-200 bg-zinc-50 px-2 py-1 text-[10px]">
          <span className="text-zinc-600">{isAr ? "تم تعديل Chicken Bowl" : "Chicken Bowl edited"}</span>
          <span className="font-medium text-zinc-900">{menuPrice}</span>
        </div>
      </div>
    );
  }

  if (stepId === "2") {
    return (
      <div className={`rounded-lg border bg-white p-3 transition ${isActive ? "border-emerald-300" : "border-zinc-200"}`}>
        <p className="text-[11px] text-zinc-500">{isAr ? "مشاركة QR" : "QR share"}</p>
        <div className="mt-2 flex items-center gap-3">
          <div className="grid h-14 w-14 grid-cols-4 gap-[2px] rounded border border-zinc-300 bg-white p-1">
            {Array.from({ length: 16 }).map((_, i) => (
              <span key={i} className={i % 3 === 0 ? "bg-zinc-800" : "bg-zinc-100"} />
            ))}
          </div>
          <div className="text-[10px] text-zinc-600">
            <p className="font-medium text-zinc-700">tawlah.app/almasa</p>
            <p>{isAr ? `تم المسح ${liveOrders + 16} مرة اليوم` : `Scanned ${liveOrders + 16} times today`}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`rounded-lg border bg-white p-3 transition ${isActive ? "border-emerald-300" : "border-zinc-200"}`}>
      <p className="text-[11px] text-zinc-500">{isAr ? "طلبات مباشرة" : "Live orders"}</p>
      <div className="mt-2 flex items-center justify-between rounded bg-zinc-50 px-2 py-1.5 text-[11px]">
        <span className="text-zinc-700">Order #{liveOrders + 260}</span>
        <span className="rounded-full bg-emerald-50 px-1.5 py-0.5 text-emerald-700">{liveStatus}</span>
      </div>
      <p className="mt-2 text-[10px] text-zinc-500">{isAr ? `آخر تحديث ${lastUpdated}` : `Updated ${lastUpdated}`}</p>
    </div>
  );
}

function SolutionResponseItem({ problemLabel, solutionLabel, isAr }) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-[0_14px_30px_rgba(0,0,0,0.06)]">
      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-xs font-semibold text-emerald-700">
        ✓
      </span>
      <div>
        <p className="text-[11px] font-medium text-zinc-500">{isAr ? "بدلاً من" : "Instead of"}</p>
        <p className="mt-1 text-sm text-zinc-600">{problemLabel}</p>
        <p className="mt-2 text-sm font-semibold text-zinc-900">{solutionLabel}</p>
      </div>
    </div>
  );
}

function PreviewPanel({ tab, liveOrders, liveStatus, menuPrice, lastUpdated, isAr }) {
  if (tab === "menu") {
    return (
      <div className="rounded-xl border border-zinc-200 bg-white p-4">
        <p className="text-xs text-zinc-500">{isAr ? "محرر القائمة" : "Menu editor"}</p>
        <div className="mt-3 grid gap-3 sm:grid-cols-[170px_1fr]">
          <div className="rounded-lg border border-zinc-200 p-2">
            <p className="text-[11px] text-zinc-500">{isAr ? "التصنيفات" : "Sections"}</p>
            {["Breakfast", "Lunch", "Desserts"].map((s) => (
              <div key={s} className="mt-1 rounded bg-zinc-50 px-2 py-1 text-[11px] text-zinc-700">{s}</div>
            ))}
          </div>
          <div className="rounded-lg border border-zinc-200 p-2">
            <p className="text-[11px] text-zinc-500">{isAr ? "الأصناف" : "Items"}</p>
            {[
              ["Egg Burrito", "$5.5"],
              ["Chicken Wrap", menuPrice],
              ["Orange Cake", "$4.0"],
            ].map((item) => (
              <div key={item[0]} className="mt-1 flex items-center justify-between rounded bg-zinc-50 px-2 py-1 text-[11px]">
                <span className="text-zinc-700">{item[0]}</span>
                <span className="text-zinc-500">{item[1]}</span>
              </div>
            ))}
          </div>
        </div>
        <p className="mt-2 text-[11px] text-zinc-500">{isAr ? `آخر تعديل: ${lastUpdated}` : `Last menu edit: ${lastUpdated}`}</p>
      </div>
    );
  }

  if (tab === "orders") {
    return (
      <div className="rounded-xl border border-zinc-200 bg-white p-4">
        <p className="text-xs text-zinc-500">{isAr ? "لوحة الطلبات" : "Orders board"}</p>
        <div className="mt-3 grid gap-2">
          {[
            [`#${liveOrders + 260}`, "2x Burger + Fries", liveStatus],
            ["#285", "1x Pasta Alfredo", "Preparing"],
            ["#286", "3x Iced Tea", "Ready"],
          ].map((order, idx) => (
            <div key={`${order[0]}-${idx}`} className="flex items-center justify-between rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2">
              <div>
                <p className="text-xs font-medium text-zinc-800">{order[0]}</p>
                <p className="text-[11px] text-zinc-500">{order[1]}</p>
              </div>
              <span className="rounded-full bg-emerald-50 px-2 py-1 text-[11px] text-emerald-700">{order[2]}</span>
            </div>
          ))}
          <p className="text-[11px] text-zinc-500">{isAr ? `طابور مباشر: ${liveOrders} طلب اليوم` : `Live queue: ${liveOrders} orders today`}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-4">
      <p className="text-xs text-zinc-500">{isAr ? "نظرة عامة على اللوحة" : "Dashboard overview"}</p>
      <div className="mt-3 grid gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-zinc-200 p-3">
          <p className="text-[11px] text-zinc-500">{isAr ? "الزيارات" : "Visits"}</p>
          <p className="mt-1 text-lg font-semibold text-zinc-900">1,240</p>
        </div>
        <div className="rounded-lg border border-zinc-200 p-3">
          <p className="text-[11px] text-zinc-500">{isAr ? "التحويل" : "Conversion"}</p>
          <p className="mt-1 text-lg font-semibold text-zinc-900">37%</p>
        </div>
        <div className="rounded-lg border border-zinc-200 p-3">
          <p className="text-[11px] text-zinc-500">{isAr ? "أفضل تصنيف" : "Top category"}</p>
          <p className="mt-1 text-sm font-semibold text-zinc-900">{isAr ? "الأطباق الرئيسية" : "Mains"}</p>
        </div>
      </div>
      <div className="mt-3 rounded-lg border border-zinc-200 p-3">
        <p className="text-[11px] text-zinc-500">{isAr ? "آخر نشاط" : "Recent activity"}</p>
        <p className="mt-1 text-[11px] text-zinc-700">{isAr ? "تم تحديث سعر Grilled Salmon" : "Price updated for Grilled Salmon"}</p>
      </div>
    </div>
  );
}

export function LandingPage() {
  const { t, locale, dir, isAr } = useI18n();
  const year = new Date().getFullYear();
  const [activeTab, setActiveTab] = useState("dashboard");
  const [liveOrders, setLiveOrders] = useState(24);
  const [statusIndex, setStatusIndex] = useState(0);
  const [menuPrice, setMenuPrice] = useState("$9.25");
  const [lastUpdated, setLastUpdated] = useState(isAr ? "الآن" : "just now");
  const [activeStepId, setActiveStepId] = useState("1");
  const [benefitView, setBenefitView] = useState("solution");
  const [activeQuote, setActiveQuote] = useState(0);
  const [liveEvent, setLiveEvent] = useState(isAr ? "تم تحديث صنف في المنيو" : "Menu item updated");
  const [demoStep, setDemoStep] = useState(0);
  const rootRef = useRef(null);
  const heroCopyRef = useRef(null);
  const heroImageRef = useRef(null);
  const previewPanelRef = useRef(null);
  const L = (v) => (typeof v === "string" ? v : v?.[locale] ?? v?.en ?? "");
  const activePreview = previewTabs.find((tab) => tab.id === activeTab) ?? previewTabs[0];
  const liveStatus = L(statusCycle[statusIndex % statusCycle.length]);

  useEffect(() => {
    const stepStatusMap = [0, 0, 1, 0, 1];
    const stepEventEn = [
      "Menu item updated",
      "QR code generated",
      "Customer scanned menu",
      "New order received",
      "Dashboard synced",
    ];
    const stepEventAr = [
      "تم تحديث صنف في المنيو",
      "تم إنشاء رمز QR",
      "قام الزبون بمسح المنيو",
      "تم استقبال طلب جديد",
      "تمت مزامنة لوحة التحكم",
    ];
    const stepTab = ["menu", "menu", "menu", "orders", "dashboard"];
    const stepCard = ["1", "2", "2", "3", "3"];

    const ticker = window.setInterval(() => {
      setDemoStep((current) => {
        const next = (current + 1) % 5;
        setActiveTab(stepTab[next]);
        setActiveStepId(stepCard[next]);
        setStatusIndex(stepStatusMap[next]);
        setActiveQuote(next % 3);
        setMenuPrice((value) => (value === "$9.25" ? "$9.50" : "$9.25"));
        setLiveOrders((value) => (value >= 29 ? 24 : value + 1));
        setLastUpdated(next === 4 ? (isAr ? "الآن" : "just now") : (isAr ? "منذ دقيقة" : "1 min ago"));
        setLiveEvent(isAr ? stepEventAr[next] : stepEventEn[next]);
        return next;
      });
    }, 3200);
    return () => window.clearInterval(ticker);
  }, [isAr]);

  useLayoutEffect(() => {
    registerLandingGsap();
    const root = rootRef.current;
    if (!root) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) return;

    const hoverCleanup = [];
    const ctx = gsap.context(() => {
      gsap.defaults({ duration: 0.5, ease: "power2.out" });

      const heroCopy = heroCopyRef.current;
      const heroImage = heroImageRef.current;
      if (heroCopy) {
        const heroItems = heroCopy.querySelectorAll("[data-hero-item]");
        gsap.fromTo(
          heroItems,
          { opacity: 0, y: 22 },
          { opacity: 1, y: 0, stagger: 0.08 }
        );
      }

      if (heroImage) {
        gsap.fromTo(
          heroImage,
          { opacity: 0, scale: 0.98 },
          { opacity: 1, scale: 1, duration: 0.55 }
        );

        const floatCard = heroImage.querySelector("[data-hero-float-card]");
        if (floatCard) {
          gsap.to(floatCard, {
            y: -5,
            duration: 2.8,
            repeat: -1,
            yoyo: true,
            ease: "power1.inOut",
          });
        }
      }

      const reveals = gsap.utils.toArray("[data-reveal]");
      reveals.forEach((el) => {
        gsap.fromTo(
          el,
          { opacity: 0, y: 24 },
          {
            opacity: 1,
            y: 0,
            scrollTrigger: {
              trigger: el,
              start: "top 80%",
              toggleActions: "play none none none",
            },
          }
        );
      });

      const staggerGroups = gsap.utils.toArray("[data-stagger]");
      staggerGroups.forEach((group) => {
        const items = group.querySelectorAll("[data-stagger-item]");
        if (!items.length) return;
        gsap.fromTo(
          items,
          { opacity: 0, y: 20 },
          {
            opacity: 1,
            y: 0,
            stagger: 0.08,
            scrollTrigger: {
              trigger: group,
              start: "top 80%",
              toggleActions: "play none none none",
            },
          }
        );
      });

      const solutionPanels = gsap.utils.toArray("[data-solution-panel]");
      solutionPanels.forEach((panel) => {
        gsap.fromTo(
          panel,
          { opacity: 0, x: -18 },
          {
            opacity: 1,
            x: 0,
            duration: 0.55,
            scrollTrigger: {
              trigger: panel,
              start: "top 82%",
              toggleActions: "play none none none",
            },
          }
        );
      });

      if (window.matchMedia("(hover: hover)").matches) {
        const hoverButtons = gsap.utils.toArray("[data-hover='button']");
        hoverButtons.forEach((btn) => {
          const onEnter = () => {
            gsap.to(btn, { scale: 1.03, duration: 0.2, ease: "power1.out" });
          };
          const onLeave = () => {
            gsap.to(btn, { scale: 1, duration: 0.2, ease: "power1.out" });
          };
          btn.addEventListener("mouseenter", onEnter);
          btn.addEventListener("mouseleave", onLeave);
          hoverCleanup.push(() => {
            btn.removeEventListener("mouseenter", onEnter);
            btn.removeEventListener("mouseleave", onLeave);
          });
        });

        const hoverCards = gsap.utils.toArray("[data-hover='card']");
        hoverCards.forEach((card) => {
          const onEnter = () => {
            gsap.to(card, { y: -4, duration: 0.2, ease: "power1.out" });
          };
          const onLeave = () => {
            gsap.to(card, { y: 0, duration: 0.2, ease: "power1.out" });
          };
          card.addEventListener("mouseenter", onEnter);
          card.addEventListener("mouseleave", onLeave);
          hoverCleanup.push(() => {
            card.removeEventListener("mouseenter", onEnter);
            card.removeEventListener("mouseleave", onLeave);
          });
        });
      }
    }, root);

    return () => {
      hoverCleanup.forEach((dispose) => dispose());
      ctx.revert();
    };
  }, []);

  useLayoutEffect(() => {
    if (!previewPanelRef.current) return;
    gsap.fromTo(previewPanelRef.current, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.35, ease: "power1.out" });
  }, [activeTab]);

  return (
    <div ref={rootRef} className="min-h-dvh bg-zinc-50 text-zinc-900 antialiased" dir={dir}>
      <header className="sticky top-0 z-40 border-b border-zinc-200/80 bg-zinc-50/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <Link href="/" className="text-lg font-semibold tracking-tight text-zinc-900">
            Tawlah
          </Link>
          <nav className="flex items-center gap-5 text-sm text-zinc-600">
            <a href="#problem" className="transition hover:text-zinc-900">
              {isAr ? "المشكلة" : "Problem"}
            </a>
            <a href="#features" className="transition hover:text-zinc-900">
              {isAr ? "المميزات" : "Features"}
            </a>
            <a href="#demo" className="hidden transition hover:text-zinc-900">
              {isAr ? "التجربة" : "Demo"}
            </a>
            <Link href="/pricing" className="transition hover:text-zinc-900">
              {t("landing.nav.pricing")}
            </Link>
            <Link href="/contact-us" className="transition hover:text-zinc-900">
              {t("landing.nav.contact")}
            </Link>
            <Link
              href="/auth/register"
              className="rounded-full bg-zinc-900 px-4 py-2 font-medium text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-zinc-800"
              data-hover="button"
            >
              {isAr ? "أنشئ قائمة مجانية" : "Create Free Menu"}
            </Link>
            <LanguageToggle variant="icon" className="ms-1" />
          </nav>
        </div>
      </header>

      <main className="relative">
        <section className="mx-auto grid max-w-6xl gap-12 px-4 py-20 sm:px-6 lg:grid-cols-[0.95fr_1.05fr] lg:items-center lg:gap-16 lg:px-8">
          <div ref={heroCopyRef}>
            <div
              className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 shadow-sm"
              data-hero-item
            >
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              {isAr ? "أوقف فوضى الطلبات وابدأ تجربة أذكى" : "Stop order chaos and launch a smarter menu"}
            </div>
            <h1 className="mt-5 text-4xl font-semibold tracking-tight text-zinc-900 sm:text-5xl lg:text-6xl" data-hero-item>
              {isAr ? "حوّل منيو مطعمك إلى تجربة تطلب أكثر." : "Turn your restaurant menu into an experience that drives more orders."}
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-8 text-zinc-600" data-hero-item>
              {isAr
                ? "أنشئ قائمة رقمية جميلة، شاركها عبر QR، حدّث الأسعار فوراً، واستقبل طلبات أوضح بدون ورق أو رسائل مشتتة."
                : "Create a premium digital menu, share it with QR, update prices instantly, and receive cleaner orders without paper or messy chats."}
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-4" data-hero-item>
              <Link
                href="/auth/register"
                className="rounded-full bg-zinc-900 px-6 py-3 text-sm font-medium text-white shadow-[0_18px_40px_rgba(24,24,27,0.2)] transition hover:-translate-y-0.5 hover:bg-zinc-800"
                data-hover="button"
              >
                {isAr ? "أنشئ قائمة مجانية" : "Create Free Menu"}
              </Link>
              <a
                href="#demo"
                className="rounded-full border border-zinc-300 bg-white px-6 py-3 text-sm font-medium text-zinc-700 transition hover:-translate-y-0.5 hover:bg-zinc-100"
                data-hover="button"
              >
                {isAr ? "شاهد تجربة حية" : "Live Demo"}
              </a>
            </div>
            <div className="mt-7 flex flex-wrap gap-2" data-hero-item>
              {heroHighlights.map((item) => (
                <span key={item.en} className="rounded-full border border-zinc-200 bg-white px-3 py-1.5 text-xs text-zinc-600 shadow-sm">
                  {L(item)}
                </span>
              ))}
            </div>
          </div>
          <div className="space-y-4">
            <div className="rounded-2xl border border-zinc-200 bg-white/80 px-4 py-3 shadow-[0_10px_40px_rgba(0,0,0,0.04)] backdrop-blur">
              <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-600">
                {demoFlowSteps.map((item, idx) => (
                  <div key={item.id} className={`flex items-center gap-2 ${idx % 2 === 0 ? "translate-y-0" : "translate-y-[1px]"}`}>
                    <button
                      type="button"
                      onClick={() => setDemoStep(item.id)}
                      className={`rounded-full px-2 py-1 transition ${demoStep === item.id ? "bg-zinc-200" : "bg-zinc-100"}`}
                    >
                      {isAr ? item.ar : item.en}
                    </button>
                    {idx < demoFlowSteps.length - 1 ? <span className="text-zinc-300">→</span> : null}
                  </div>
                ))}
              </div>
              <div className="mt-2 flex items-center justify-between">
                <p className="text-[11px] text-zinc-500">{isAr ? `مباشر: ${liveEvent}` : `Live: ${liveEvent}`}</p>
                <button
                  type="button"
                  onClick={() => setDemoStep(0)}
                  className="rounded border border-zinc-200 px-2 py-1 text-[11px] text-zinc-600 hover:bg-zinc-100"
                >
                  {isAr ? "إعادة العرض" : "Replay demo"}
                </button>
              </div>
            </div>
            <div
              ref={heroImageRef}
              className="relative overflow-hidden rounded-[2rem] border border-zinc-200 bg-gradient-to-br from-white via-white to-zinc-100/70 p-4 shadow-[0_30px_80px_rgba(0,0,0,0.08)]"
              data-hover="card"
            >
              <div className="absolute -left-10 -top-10 h-40 w-40 rounded-full bg-emerald-200/50 blur-3xl" aria-hidden />
              <div className="absolute -bottom-10 -right-10 h-40 w-40 rounded-full bg-violet-200/50 blur-3xl" aria-hidden />
              <HeroProductVisual liveOrders={liveOrders} liveStatus={liveStatus} menuPrice={menuPrice} isAr={isAr} demoStep={demoStep} />
            </div>
          </div>
        </section>

        <section className="border-y border-zinc-200 bg-white/70" id="social-proof">
          <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8" data-reveal>
            <p className="text-xs font-medium tracking-[0.18em] text-zinc-500 uppercase">{isAr ? "يثق بها ملاك مطاعم وفرق تشغيل" : "Trusted by restaurant owners and operators"}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {trustedBrands.map((brand, idx) => (
                <span
                  key={brand}
                  className={`rounded-md border border-zinc-200 px-3 py-1.5 text-xs text-zinc-600 ${idx % 2 === 0 ? "bg-zinc-50" : "bg-white"}`}
                >
                  {brand}
                </span>
              ))}
            </div>
            <div className="mt-6 hidden grid gap-3 sm:grid-cols-3" data-stagger="impact-stats">
              {impactStats.map((stat, idx) => (
                <article
                  key={stat.label.en}
                  className={`rounded-lg border border-zinc-200 p-4 ${idx === 1 ? "bg-zinc-100" : "bg-white"}`}
                  data-stagger-item
                  data-hover="card"
                >
                  <p className="text-xs text-zinc-500">{L(stat.label)}</p>
                  <p className="mt-1 text-lg font-semibold text-zinc-900">{L(stat.value)}</p>
                </article>
              ))}
            </div>
            <p className="mt-3 hidden text-[11px] text-zinc-500">{isAr ? "الأرقام تختلف حسب الموقع وجودة القائمة ونمط التشغيل." : "Benchmarks vary by location, menu quality, and service model."}</p>
          </div>
        </section>

        <section id="problem" className="border-t border-zinc-200 bg-zinc-50/70">
          <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8" data-reveal>
            <div className="relative grid gap-8 lg:grid-cols-2 lg:gap-10">
              <div className="hidden lg:block absolute inset-y-2 left-1/2 w-px -translate-x-1/2 bg-gradient-to-b from-transparent via-zinc-200 to-transparent" aria-hidden />

              <div className="space-y-6 lg:pe-8">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500">{isAr ? "المشكلة" : "The problem"}</p>
                <h2 className="text-3xl font-semibold tracking-tight text-zinc-900 sm:text-4xl">
                  {isAr ? "مطاعم كثيرة تخسر وقتاً ومبيعات بسبب طريقة عرض وطلب قديمة." : "Too many restaurants lose time and orders because their menu experience still feels old."}
                </h2>
                <div className="grid gap-4" data-stagger="problem-cards">
                  {solutionRows.map((row) => (
                    <article
                      key={`problem-${row.problem.en}`}
                      className="rounded-[1.5rem] border border-zinc-200 bg-white p-6 transition hover:-translate-y-1 hover:shadow-[0_20px_50px_rgba(0,0,0,0.05)]"
                      data-stagger-item
                      data-hover="card"
                    >
                      <div className="mb-4 inline-flex rounded-full bg-red-50 px-3 py-1 text-xs font-medium text-red-600">
                        {isAr ? "ألم يومي" : "Daily pain"}
                      </div>
                      <h3 className="text-lg font-semibold text-zinc-900">{L(row.problem)}</h3>
                      <p className="mt-3 text-sm leading-7 text-zinc-600">
                        {row.problem.en === "WhatsApp orders get messy fast"
                          ? isAr
                            ? "الطلبات تضيع بين الرسائل والملاحظات والصور. والموظف يعيد نفس الشرح مراراً."
                            : "Orders disappear between chat threads, notes, and screenshots. Staff repeat the same answers all day."
                          : row.problem.en === "Printed menus go out of date"
                            ? isAr
                              ? "الأسعار القديمة تبقى أمام الزبون، والأصناف النافدة تخلق إحراجاً وتأخيراً."
                              : "Old prices stay visible, sold-out dishes create awkward moments, and service slows down."
                            : isAr
                              ? "الزبون يتوه في قائمة ضعيفة على الجوال، فيتأخر القرار ويقل احتمال الطلب."
                              : "Guests struggle through a weak mobile menu, take longer to decide, and order less confidently."}
                      </p>
                    </article>
                  ))}
                </div>
              </div>

              <div className="space-y-6 rounded-[2rem] border border-zinc-200 bg-white p-6 shadow-[0_24px_70px_rgba(0,0,0,0.05)] lg:ps-8" data-solution-panel>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500">{isAr ? "الحل" : "The solution"}</p>
                <h2 className="text-3xl font-semibold tracking-tight text-zinc-900 sm:text-4xl">
                  <span className="text-emerald-700">Tawlah</span>{" "}
                  {isAr ? "تجعل القائمة والطلب والتحديث أسرع بكثير." : "makes menus, updates, and ordering dramatically simpler."}
                </h2>
                <p className="text-base leading-8 text-zinc-600">
                  {isAr
                    ? "بدلاً من وقت يضيع في شرح متكرر وقائمة لا تقنع، Tawlah تنقل مطعمك من فوضى التشغيل إلى تجربة طلب واضحة تدفع الزبون للقرار أسرع وتمنح فريقك تحكم فعلي."
                    : "Replace repetitive explanations and confusing menu flows with a clear, conversion-focused ordering journey that gives your team real operational control."}
                </p>
                <div className="space-y-3">
                  {solutionRows.map((row) => (
                    <SolutionResponseItem
                      key={`solution-${row.problem.en}`}
                      problemLabel={L(row.problem)}
                      solutionLabel={L(row.solution)}
                      isAr={isAr}
                    />
                  ))}
                </div>
                <div className="pt-1">
                  <Link
                    href="/auth/register"
                    className="inline-flex rounded-full bg-zinc-900 px-6 py-3 text-sm font-medium text-white shadow-[0_18px_40px_rgba(24,24,27,0.2)] transition hover:-translate-y-0.5 hover:bg-zinc-800"
                    data-hover="button"
                  >
                    {isAr ? "ابدأ الآن" : "Start now"}
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        <BeforeAfterSection />

        <section id="features" className="border-t border-zinc-200 bg-white">
          <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8" data-reveal>
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500">{isAr ? "المميزات" : "Features"}</p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight text-zinc-900 sm:text-4xl">
                {isAr ? "كل ما تحتاجه لتجعل القائمة تبدو حديثة وتبيع أكثر." : "Everything you need to make your menu feel modern and sell better."}
              </h2>
            </div>
            <div className="mt-10 grid gap-4 lg:grid-cols-3" data-stagger="feature-cards">
              {featureCards.map((card, index) => (
                <article
                  key={card.title.en}
                  className={`rounded-[1.5rem] border border-zinc-200 p-6 transition hover:-translate-y-1 hover:shadow-[0_24px_60px_rgba(0,0,0,0.06)] ${
                    index === 1 ? "bg-zinc-900 text-white" : "bg-zinc-50"
                  }`}
                  data-stagger-item
                  data-hover="card"
                >
                  <div className={`mb-5 h-11 w-11 rounded-2xl ${index === 1 ? "bg-white/10" : "bg-white"} flex items-center justify-center text-lg`}>
                    {index === 0 ? "QR" : index === 1 ? "++" : "UI"}
                  </div>
                  <h3 className={`text-lg font-semibold ${index === 1 ? "text-white" : "text-zinc-900"}`}>{L(card.title)}</h3>
                  <p className={`mt-3 text-sm leading-7 ${index === 1 ? "text-zinc-300" : "text-zinc-600"}`}>{L(card.body)}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="demo" className="hidden border-t border-zinc-200 bg-white">
          <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8 lg:-translate-y-1" data-reveal>
            <div className="grid items-center gap-8 lg:grid-cols-[0.9fr_1.1fr]">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500">{isAr ? "التجربة الحية" : "Try the live demo"}</p>
                <h2 className="mt-3 text-3xl font-semibold tracking-tight text-zinc-900 sm:text-4xl">
                  {isAr ? "شاهد كيف يشعر الزبون وكيف يراه فريقك." : "See what customers feel and what your team controls."}
                </h2>
                <p className="mt-4 text-base leading-8 text-zinc-600">
                  {isAr
                    ? "استكشف شكل المنيو على الجوال، ثم راقب كيف تصل التحديثات والطلبات إلى لوحة التحكم. هذه ليست صورة ثابتة. إنها تجربة المنتج."
                    : "Explore the guest-facing mobile menu, then see how updates and orders flow into the dashboard. This is not a static screenshot. It is the product story."}
                </p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <a
                    href="#preview"
                    className="rounded-full bg-zinc-900 px-6 py-3 text-sm font-medium text-white transition hover:-translate-y-0.5 hover:bg-zinc-800"
                    data-hover="button"
                  >
                    {isAr ? "ابدأ العرض الحي" : "Start Live Demo"}
                  </a>
                  <Link
                    href="/auth/register"
                    className="rounded-full border border-zinc-300 bg-white px-6 py-3 text-sm font-medium text-zinc-700 transition hover:-translate-y-0.5 hover:bg-zinc-100"
                    data-hover="button"
                  >
                    {isAr ? "أنشئ قائمة مجانية" : "Create Free Menu"}
                  </Link>
                </div>
              </div>
              <div className="rounded-[2rem] border border-zinc-200 bg-gradient-to-br from-zinc-50 to-white p-5 shadow-[0_24px_70px_rgba(0,0,0,0.05)]" data-hover="card">
                <div className="rounded-2xl border border-zinc-200 bg-white p-4">
                  <div className="mb-4 flex items-center justify-between">
                    <p className="text-sm font-semibold text-zinc-900">{isAr ? "الذي ستجربه" : "What you’ll experience"}</p>
                    <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
                      {isAr ? "حي" : "Live"}
                    </span>
                  </div>
                  <div className="space-y-3">
                    {[
                      isAr ? "معاينة منيو سريع وواضح على الجوال" : "A fast, clean mobile menu preview",
                      isAr ? "انتقال من التصفح إلى الطلب بدون تشتيت" : "A smoother path from browsing to ordering",
                      isAr ? "لوحة تحكم توضّح ما يحدث لحظة بلحظة" : "A dashboard view that shows what happens in real time",
                    ].map((line) => (
                      <div key={line} className="flex items-start gap-3 rounded-2xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm text-zinc-700">
                        <span className="mt-0.5 h-2 w-2 rounded-full bg-emerald-500" />
                        <span>{line}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="how-it-works" className="border-t border-zinc-200 bg-white">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8 lg:translate-y-1">
            <h2 className="text-2xl font-semibold tracking-tight text-zinc-900 sm:text-3xl" data-reveal>{isAr ? "كيف تعمل" : "How it works"}</h2>
            <p className="mt-2 text-sm text-zinc-500">{isAr ? "ثلاث خطوات فقط للانتقال من الفوضى إلى تجربة بيع مرتبة." : "Just three steps to move from chaos to a polished selling experience."}</p>
            <div className="mt-8 grid gap-6" data-stagger="steps">
              {stepFlow.map((step, index) => (
                <article
                  key={step.id}
                  className={`group grid items-center gap-6 rounded-xl border p-5 transition md:grid-cols-[auto_1fr_220px] md:p-6 hover:bg-white ${
                    activeStepId === step.id ? "border-emerald-300 bg-white" : "border-zinc-200 bg-zinc-50"
                  }`}
                  data-stagger-item
                  data-hover="card"
                  onMouseEnter={() => setActiveStepId(step.id)}
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-600 text-sm font-semibold text-white">
                      {step.id}
                    </span>
                    {index < stepFlow.length - 1 ? <span className="hidden h-px w-12 bg-zinc-300 md:block" aria-hidden /> : null}
                  </div>
                  <div>
                    <h3 className="text-lg font-medium text-zinc-900">{L(step.title)}</h3>
                    <p className="mt-1 text-sm text-zinc-600">{L(step.detail)}</p>
                  </div>
                  <StepVisual
                    stepId={step.id}
                    liveStatus={liveStatus}
                    menuPrice={menuPrice}
                    lastUpdated={lastUpdated}
                    liveOrders={liveOrders}
                    isAr={isAr}
                    isActive={activeStepId === step.id}
                  />
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="preview" className="hidden border-t border-zinc-200 bg-zinc-50/60">
          <div className="mx-auto max-w-6xl px-4 py-18 sm:px-6 lg:px-8 lg:-translate-y-1" data-reveal>
            <h2 className="text-2xl font-semibold tracking-tight text-zinc-900 sm:text-3xl">{isAr ? "داخل المنتج" : "Inside the product"}</h2>
            <p className="mt-2 text-sm text-zinc-500">
              {isAr ? "شاهد كيف تتحول التعديلات والطلبات إلى تشغيل أوضح وأسرع." : "See how edits, orders, and operations come together in one cleaner flow."}
            </p>
            <div className="mt-6 inline-flex rounded-md border border-zinc-200 bg-white p-1">
              {previewTabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`rounded-md px-3 py-2 text-sm transition ${
                    activeTab === tab.id ? "bg-emerald-600 text-white" : "text-zinc-600 hover:bg-zinc-100"
                  }`}
                  data-hover="button"
                >
                  {L(tab.label)}
                </button>
              ))}
            </div>
            <div className="mt-8 grid items-center gap-8 lg:grid-cols-[0.9fr_1.1fr]">
              <div>
                <h3 className="text-xl font-semibold text-zinc-900">{L(activePreview.title)}</h3>
                <p className="mt-3 text-zinc-600">{L(activePreview.description)}</p>
                <p className="mt-2 text-xs text-zinc-500">{isAr ? `آخر حدث: ${liveEvent}` : `Latest event: ${liveEvent}`}</p>
                <dl className="mt-6 space-y-3">
                  {proof.map((item) => (
                    <div key={item.label.en} className="flex items-center justify-between border-b border-zinc-200 pb-2">
                      <dt className="text-sm text-zinc-500">{L(item.label)}</dt>
                      <dd className="text-sm font-medium text-zinc-900">{L(item.value)}</dd>
                    </div>
                  ))}
                </dl>
              </div>
              <div ref={previewPanelRef} className="transition" data-hover="card">
                <PreviewPanel
                  tab={activePreview.id}
                  liveOrders={liveOrders}
                  liveStatus={liveStatus}
                  menuPrice={menuPrice}
                  lastUpdated={lastUpdated}
                  isAr={isAr}
                />
              </div>
            </div>
          </div>
        </section>

        <section className="hidden border-t border-zinc-200 bg-white">
          <div className="mx-auto max-w-6xl px-4 py-18 sm:px-6 lg:px-8" data-reveal>
            <h2 className="text-2xl font-semibold tracking-tight text-zinc-900 sm:text-3xl">{isAr ? "دليل ثقة" : "Social proof"}</h2>
            <div className="mt-8 grid gap-4 md:grid-cols-3">
              <blockquote className={`rounded-xl border bg-white p-5 text-sm leading-6 text-zinc-700 ${activeQuote === 0 ? "border-emerald-300" : "border-zinc-200"}`} data-hover="card">
                <div className="mb-3 flex items-center gap-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-zinc-100 text-xs font-semibold text-zinc-700">RM</span>
                  <span className="text-xs text-zinc-500">{isAr ? "مدير مطعم" : "Restaurant manager"}</span>
                </div>
                {isAr ? '"نقدر نحدّث الأطباق خلال دقائق قبل الذروة."' : '"We can update dishes in minutes before peak hours."'}
                <p className="mt-2 text-[11px] text-zinc-500">{isAr ? "قبل دقيقتين" : "2 min ago"}</p>
              </blockquote>
              <blockquote className={`rounded-xl border bg-white p-5 text-sm leading-6 text-zinc-700 ${activeQuote === 1 ? "border-emerald-300" : "border-zinc-200"}`} data-hover="card">
                <div className="mb-3 flex items-center gap-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-zinc-100 text-xs font-semibold text-zinc-700">OL</span>
                  <span className="text-xs text-zinc-500">{isAr ? "مسؤول التشغيل" : "Operations lead"}</span>
                </div>
                {isAr ? '"منيو QR خفّض تكاليف الطباعة في فروعنا."' : '"The QR menu reduced printing costs across our branches."'}
                <p className="mt-2 text-[11px] text-zinc-500">{isAr ? "الآن" : "just now"}</p>
              </blockquote>
              <blockquote className={`rounded-xl border bg-white p-5 text-sm leading-6 text-zinc-700 ${activeQuote === 2 ? "border-emerald-300" : "border-zinc-200"}`} data-hover="card">
                <div className="mb-3 flex items-center gap-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-zinc-100 text-xs font-semibold text-zinc-700">CO</span>
                  <span className="text-xs text-zinc-500">{isAr ? "صاحب مقهى" : "Cafe owner"}</span>
                </div>
                {isAr ? '"الزبائن يلقون اللي يريدوه أسرع، والخدمة صارت أسلس."' : '"Guests find what they need faster, so service is smoother."'}
                <p className="mt-2 text-[11px] text-zinc-500">{isAr ? "منذ 5 دقائق" : "5 min ago"}</p>
              </blockquote>
            </div>
          </div>
        </section>

        <section className="border-t border-zinc-200 bg-gradient-to-b from-white to-zinc-50/80">
          <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8" data-reveal>
            <div className="rounded-[2rem] border border-zinc-200 bg-white px-6 py-14 text-center shadow-[0_30px_80px_rgba(0,0,0,0.06)] sm:px-10">
            <h2 className="text-3xl font-semibold tracking-tight text-zinc-900">{isAr ? "جاهز توقف فوضى القوائم والطلبات؟" : "Ready to stop losing time on messy menus and messy orders?"}</h2>
            <p className="mx-auto mt-3 max-w-2xl text-zinc-600">
              {isAr ? "أنشئ قائمة تبدو حديثة، شاركها في دقائق، وامنح زبائنك تجربة أسهل تجعلك تبدو أكثر احترافية من أول طلب." : "Launch a menu that feels modern, share it in minutes, and give your guests an easier ordering experience from the first click."}
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/auth/register"
                className="inline-flex rounded-full bg-zinc-900 px-8 py-3 text-sm font-medium text-white transition hover:-translate-y-0.5 hover:bg-zinc-800"
                data-hover="button"
              >
                {isAr ? "أنشئ قائمة مجانية" : "Create Free Menu"}
              </Link>
              <a
                href="#demo"
                className="inline-flex rounded-full border border-zinc-300 bg-white px-8 py-3 text-sm font-medium text-zinc-700 transition hover:-translate-y-0.5 hover:bg-zinc-100"
                data-hover="button"
              >
                {isAr ? "شاهد التجربة" : "Live Demo"}
              </a>
            </div>
            <p className="mt-4 text-sm text-zinc-500">{isAr ? "بدون إعداد معقد. ابدأ خلال دقائق." : "No complicated setup. Start in minutes."}</p>
            </div>
          </div>
        </section>
      </main>

      <LandingFooter year={year} />
    </div>
  );
}
