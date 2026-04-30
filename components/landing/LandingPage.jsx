"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { gsap, registerLandingGsap } from "../../lib/landing/gsapClient";
import { BeforeAfterSection } from "./BeforeAfterSection";
import { LandingFooter } from "./LandingFooter";
import { LanguageToggle } from "../ui/LanguageToggle";
import { BrandLogo } from "../ui/BrandLogo";
import { useI18n } from "../../lib/i18n/useI18n";
import { cn } from "../ui/cn";
import {
  landingCtaPrimary,
  landingCtaPrimaryLg,
  landingCtaPrimaryOnDark,
  landingCtaPrimarySm,
  landingCtaSecondary,
  landingCtaSecondaryMuted,
} from "./ctaStyles";

const heroHighlights = [
  { en: "Voice-first menu setup", ar: "إدخال صوتي سريع" },
  { en: "QR ready in minutes", ar: "QR جاهز خلال دقائق" },
  { en: "Mobile-ready from day one", ar: "جاهز للموبايل من أول يوم" },
];

const proof = [
  { label: { en: "Setup time", ar: "وقت الإعداد" }, value: { en: "10 minutes", ar: "10 دقائق" } },
  { label: { en: "Price updates", ar: "تحديث الأسعار" }, value: { en: "Instant", ar: "فوري" } },
  { label: { en: "Ordering flow", ar: "رحلة الطلب" }, value: { en: "QR to checkout", ar: "من QR إلى الطلب" } },
];

const stepFlow = [
  {
    id: "1",
    title: { en: "Speak your menu", ar: "احجي المنيو بصوتك" },
    detail: { en: "Say dish names and prices naturally, and let the system structure everything.", ar: "قول أسماء الأطباق والأسعار بشكل طبيعي وخلي النظام يرتب كلشي." },
  },
  {
    id: "2",
    title: { en: "Edit in seconds", ar: "عدّل إذا تحب" },
    detail: { en: "Add photos or tweak any item quickly before publishing.", ar: "تقدر تضيف صور أو تعدّل أي شي بسهولة قبل النشر." },
  },
  {
    id: "3",
    title: { en: "Publish your link", ar: "انشر الرابط" },
    detail: { en: "Get a ready menu link and share it instantly with customers.", ar: "يصير عندك منيو جاهز برابط خاص تقدر تشاركه فوراً." },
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
    title: { en: "Voice input instead of typing", ar: "إدخال صوتي سريع بدل الكتابة" },
    body: { en: "Describe your menu naturally and publish faster.", ar: "احجي المنيو بطريقتك وخلي النظام يبنيه بسرعة." },
  },
  {
    title: { en: "Clean ready-made design", ar: "تصميم جاهز يطلع مرتب" },
    body: { en: "Get a polished menu layout without design effort.", ar: "شكله احترافي وجاهز بدون تعب تصميم." },
  },
  {
    title: { en: "Link + QR + mobile ready", ar: "رابط خاص + QR + موبايل" },
    body: { en: "Share one link, print QR, and manage updates anytime.", ar: "شارك رابطك، اطبع QR، وعدّل بأي وقت بسهولة." },
  },
];

const landingPricingPlans = [
  {
    id: "starter",
    badge: { en: "Starter", ar: "بداية" },
    price: "$0",
    period: { en: "/month", ar: "/شهرياً" },
    summary: {
      en: "For small branches testing digital ordering.",
      ar: "للفروع الصغيرة التي تريد بدء الطلب الرقمي بسرعة.",
    },
    features: {
      en: ["1 active menu", "QR + public link", "Up to 40 items"],
      ar: ["قائمة واحدة فعالة", "QR + رابط عام", "حتى 40 صنف"],
    },
  },
  {
    id: "pro",
    badge: { en: "Most popular", ar: "الأكثر طلباً" },
    price: "$19",
    period: { en: "/month", ar: "/شهرياً" },
    summary: {
      en: "For growing and multi-branch restaurants needing deeper operations.",
      ar: "للمطاعم المتوسعة ومتعددة الفروع التي تحتاج تشغيل أعمق.",
    },
    features: {
      en: ["Unlimited menus", "Advanced visual editor", "Realtime insights + priority support"],
      ar: ["قوائم غير محدودة", "محرر مرئي متقدم", "تحليلات لحظية + دعم أولوية"],
    },
    highlight: true,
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
      <div className="rounded-xl border border-black/5 bg-white p-4 shadow-[0_8px_24px_rgba(0,0,0,0.06)] transition duration-300 group-hover:scale-[1.01]">
        <div className="mb-3 flex items-center justify-between">
          <p className="text-xs font-medium text-ash">{isAr ? "لوحة طاولة" : "Tawlah Dashboard"}</p>
          <span className="rounded-full bg-brand/10 px-2 py-1 text-[11px] font-medium text-brand">
            {isAr ? "مباشر" : "Live"}
          </span>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-lg border border-silver bg-mist p-3">
            <p className="text-xs text-ash">{isAr ? "طلبات اليوم" : "Today orders"}</p>
            <p className="mt-1 text-lg font-semibold text-ink">{liveOrders}</p>
            <p className="mt-1 text-[11px] text-ash">{isAr ? "تحديث الآن" : "Updated just now"}</p>
          </div>
          <div className="rounded-lg border border-black/5 p-3">
            <p className="text-xs text-ash">{isAr ? "متوسط التحضير" : "Avg prep"}</p>
            <p className="mt-1 text-lg font-semibold text-ink">11m</p>
          </div>
          <div className="rounded-lg border border-black/5 p-3">
            <p className="text-xs text-ash">{isAr ? "الحالة" : "Status"}</p>
            <p className="mt-1 text-sm font-semibold text-ink">{liveStatus}</p>
          </div>
        </div>
        <div className="mt-4 rounded-lg border border-black/5 p-3">
          <p className="text-xs text-ash">{isAr ? "الأصناف الأكثر طلباً" : "Popular items"}</p>
          <div className="mt-3 space-y-2">
            {popularItems.map((item) => (
              <div key={item[0]} className="flex items-center justify-between rounded-md bg-mist/40 px-2 py-1.5 text-xs">
                <span className="text-graphite">{item[0]}</span>
                <span className="text-ash">{item[1]}</span>
                <span className="text-ash">{item[2]}</span>
              </div>
            ))}
          </div>
          <div className="mt-2 flex items-center justify-between rounded-md border border-black/5 bg-white px-2 py-1.5 text-[11px]">
            <span className="text-ash">{isAr ? `طلب جديد #${liveOrders + 260}` : `New order #${liveOrders + 260}`}</span>
            <span className="rounded-full bg-brand/10 px-1.5 py-0.5 text-brand">{liveStatus}</span>
          </div>
        </div>
      </div>

      <div
        data-hero-float-card
        className="absolute -bottom-5 -left-5 w-48 rounded-xl border border-black/5 bg-white p-3 shadow-[0_8px_20px_rgba(0,0,0,0.08)] transition duration-300 group-hover:shadow-[0_12px_26px_rgba(0,0,0,0.12)]"
      >
        <p className="text-[11px] text-ash">{isAr ? "معاينة منيو الجوال" : "Mobile menu preview"}</p>
        <div className="mt-2 rounded-lg border border-black/5 p-2">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-medium text-graphite">{isAr ? "الغداء" : "Lunch"}</span>
            <span className="text-ash">{isAr ? "12 صنف" : "12 items"}</span>
          </div>
          <div className="mt-2 space-y-1.5">
            {mobileItems.map((item) => (
              <div key={item[0]} className="flex items-center justify-between rounded bg-mist/40 px-2 py-1 text-[10px]">
                <span className="text-graphite">{item[0]}</span>
                <span className="text-ash">{item[1]}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="absolute -right-3 top-4 w-44 space-y-2">
        <div className={`rounded-lg border border-black/5 bg-white px-2 py-1.5 text-[11px] transition duration-500 ${demoStep >= 0 ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"}`}>
          {isAr ? "تمت إضافة: باول دجاج سبايسي" : "Added: Spicy Chicken Bowl"}
        </div>
        <div className={`rounded-lg border border-black/5 bg-white px-2 py-1.5 text-[11px] transition duration-500 ${demoStep >= 1 ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"}`}>
          {isAr ? "تم إنشاء QR ومشاركته" : "QR generated and shared"}
        </div>
        <div className={`rounded-lg border border-black/5 bg-white px-2 py-1.5 text-[11px] transition duration-500 ${demoStep >= 2 ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"}`}>
          {isAr ? "عميل جديد فتح المنيو" : "Customer opened menu"}
        </div>
      </div>
    </div>
  );
}

function StepVisual({ stepId, liveStatus, menuPrice, lastUpdated, liveOrders, isAr, isActive }) {
  if (stepId === "1") {
    return (
      <div className={`rounded-lg border bg-white p-3 transition ${isActive ? "border-brand/35" : "border-black/5"}`}>
        <p className="text-[11px] text-ash">{isAr ? "منشئ القائمة" : "Menu builder"}</p>
        <div className="mt-2 space-y-1.5">
          <div className="rounded bg-mist/40 px-2 py-1 text-[11px] text-graphite">Burgers</div>
          <div className="rounded bg-mist/40 px-2 py-1 text-[11px] text-graphite">Main dishes</div>
          <div className="rounded bg-mist/40 px-2 py-1 text-[11px] text-graphite">Drinks</div>
        </div>
        <div className="mt-2 flex items-center justify-between rounded border border-black/5 bg-mist/40 px-2 py-1 text-[10px]">
          <span className="text-ash">{isAr ? "تم تعديل Chicken Bowl" : "Chicken Bowl edited"}</span>
          <span className="font-medium text-ink">{menuPrice}</span>
        </div>
      </div>
    );
  }

  if (stepId === "2") {
    return (
      <div className={`rounded-lg border bg-white p-3 transition ${isActive ? "border-brand/35" : "border-black/5"}`}>
        <p className="text-[11px] text-ash">{isAr ? "مشاركة QR" : "QR share"}</p>
        <div className="mt-2 flex items-center gap-3">
          <div className="grid h-14 w-14 grid-cols-4 gap-[2px] rounded border border-silver bg-white p-1">
            {Array.from({ length: 16 }).map((_, i) => (
              <span key={i} className={i % 3 === 0 ? "bg-ink" : "bg-mist"} />
            ))}
          </div>
          <div className="text-[10px] text-ash">
            <p className="font-medium text-graphite">tawlah.app/almasa</p>
            <p>{isAr ? `تم المسح ${liveOrders + 16} مرة اليوم` : `Scanned ${liveOrders + 16} times today`}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`rounded-lg border bg-white p-3 transition ${isActive ? "border-brand/35" : "border-black/5"}`}>
      <p className="text-[11px] text-ash">{isAr ? "طلبات مباشرة" : "Live orders"}</p>
      <div className="mt-2 flex items-center justify-between rounded bg-mist/40 px-2 py-1.5 text-[11px]">
        <span className="text-graphite">Order #{liveOrders + 260}</span>
        <span className="rounded-full bg-brand/10 px-1.5 py-0.5 text-brand">{liveStatus}</span>
      </div>
      <p className="mt-2 text-[10px] text-ash">{isAr ? `آخر تحديث ${lastUpdated}` : `Updated ${lastUpdated}`}</p>
    </div>
  );
}

function SolutionResponseItem({ problemLabel, solutionLabel, isAr }) {
  return (
    <div className="flex items-start gap-3 rounded-lg border border-white/30 bg-white/10 p-4 text-white shadow-sm backdrop-blur-[2px] transition hover:-translate-y-0.5 hover:bg-white/15">
      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-white/35 bg-white/10 text-xs font-semibold text-white">
        ✓
      </span>
      <div className="min-w-0 text-white">
        <p className="text-[11px] font-medium text-white/75">{isAr ? "بدلاً من" : "Instead of"}</p>
        <p className="mt-1 text-sm text-white/90">{problemLabel}</p>
        <p className="mt-2 text-sm font-semibold text-white">{solutionLabel}</p>
      </div>
    </div>
  );
}

function PreviewPanel({ tab, liveOrders, liveStatus, menuPrice, lastUpdated, isAr }) {
  if (tab === "menu") {
    return (
      <div className="rounded-xl border border-black/5 bg-white p-4">
        <p className="text-xs text-ash">{isAr ? "محرر القائمة" : "Menu editor"}</p>
        <div className="mt-3 grid gap-3 sm:grid-cols-[170px_1fr]">
          <div className="rounded-lg border border-black/5 p-2">
            <p className="text-[11px] text-ash">{isAr ? "التصنيفات" : "Sections"}</p>
            {["Breakfast", "Lunch", "Desserts"].map((s) => (
              <div key={s} className="mt-1 rounded bg-mist/40 px-2 py-1 text-[11px] text-graphite">{s}</div>
            ))}
          </div>
          <div className="rounded-lg border border-black/5 p-2">
            <p className="text-[11px] text-ash">{isAr ? "الأصناف" : "Items"}</p>
            {[
              ["Egg Burrito", "$5.5"],
              ["Chicken Wrap", menuPrice],
              ["Orange Cake", "$4.0"],
            ].map((item) => (
              <div key={item[0]} className="mt-1 flex items-center justify-between rounded bg-mist/40 px-2 py-1 text-[11px]">
                <span className="text-graphite">{item[0]}</span>
                <span className="text-ash">{item[1]}</span>
              </div>
            ))}
          </div>
        </div>
        <p className="mt-2 text-[11px] text-ash">{isAr ? `آخر تعديل: ${lastUpdated}` : `Last menu edit: ${lastUpdated}`}</p>
      </div>
    );
  }

  if (tab === "orders") {
    return (
      <div className="rounded-xl border border-black/5 bg-white p-4">
        <p className="text-xs text-ash">{isAr ? "لوحة الطلبات" : "Orders board"}</p>
        <div className="mt-3 grid gap-2">
          {[
            [`#${liveOrders + 260}`, "2x Burger + Fries", liveStatus],
            ["#285", "1x Pasta Alfredo", "Preparing"],
            ["#286", "3x Iced Tea", "Ready"],
          ].map((order, idx) => (
            <div key={`${order[0]}-${idx}`} className="flex items-center justify-between rounded-lg border border-black/5 bg-mist/40 px-3 py-2">
              <div>
                <p className="text-xs font-medium text-graphite">{order[0]}</p>
                <p className="text-[11px] text-ash">{order[1]}</p>
              </div>
              <span className="rounded-full bg-brand/10 px-2 py-1 text-[11px] text-brand">{order[2]}</span>
            </div>
          ))}
          <p className="text-[11px] text-ash">{isAr ? `طابور مباشر: ${liveOrders} طلب اليوم` : `Live queue: ${liveOrders} orders today`}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-black/5 bg-white p-4">
      <p className="text-xs text-ash">{isAr ? "نظرة عامة على اللوحة" : "Dashboard overview"}</p>
      <div className="mt-3 grid gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-black/5 p-3">
          <p className="text-[11px] text-ash">{isAr ? "الزيارات" : "Visits"}</p>
          <p className="mt-1 text-lg font-semibold text-ink">1,240</p>
        </div>
        <div className="rounded-lg border border-black/5 p-3">
          <p className="text-[11px] text-ash">{isAr ? "التحويل" : "Conversion"}</p>
          <p className="mt-1 text-lg font-semibold text-ink">37%</p>
        </div>
        <div className="rounded-lg border border-black/5 p-3">
          <p className="text-[11px] text-ash">{isAr ? "أفضل تصنيف" : "Top category"}</p>
          <p className="mt-1 text-sm font-semibold text-ink">{isAr ? "الأطباق الرئيسية" : "Mains"}</p>
        </div>
      </div>
      <div className="mt-3 rounded-lg border border-black/5 p-3">
        <p className="text-[11px] text-ash">{isAr ? "آخر نشاط" : "Recent activity"}</p>
        <p className="mt-1 text-[11px] text-graphite">{isAr ? "تم تحديث سعر Grilled Salmon" : "Price updated for Grilled Salmon"}</p>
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
          { opacity: 1, y: 16 },
          {
            opacity: 1,
            y: 0,
            duration: 0.55,
            scrollTrigger: {
              trigger: panel,
              start: "top 88%",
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
    <div ref={rootRef} className="min-h-dvh bg-paper text-ink antialiased" dir={dir}>
      <header className="sticky top-0 z-40 border-b border-black/5 bg-paper/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <Link href="/" className="inline-flex items-center">
            <BrandLogo isAr={isAr} priority />
          </Link>
          <nav className="flex items-center gap-5 text-sm text-ash">
            <a href="#how-it-works" className="transition hover:text-brand">
              {isAr ? "كيف تعمل" : "How It Works"}
            </a>
            <a href="#features" className="transition hover:text-brand">
              {isAr ? "المميزات" : "Features"}
            </a>
            <a href="#demo" className="transition hover:text-brand">
              {isAr ? "التجربة" : "Demo"}
            </a>
            <a href="#pricing" className="transition hover:text-brand">
              {isAr ? "الأسعار" : "Pricing"}
            </a>
            <Link href="/contact-us" className="transition hover:text-brand">
              {t("landing.nav.contact")}
            </Link>
            <Link
              href="/auth/register"
              className={cn(landingCtaPrimarySm)}
              data-hover="button"
            >
              {isAr ? "أنشئ قائمة مجانية" : "Create Free Menu"}
            </Link>
            <LanguageToggle variant="icon" className="ms-1" />
          </nav>
        </div>
      </header>

      <main className="relative">
        <section id="hero" className="mx-auto grid max-w-6xl gap-12 px-4 py-20 sm:px-6 lg:grid-cols-[0.95fr_1.05fr] lg:items-center lg:gap-16 lg:px-8">
          <div ref={heroCopyRef}>
            <div
              className="inline-flex items-center gap-2 rounded-md border border-brand/25 bg-brand/8 px-3 py-1 text-xs font-medium text-brand shadow-sm"
              data-hero-item
            >
              <span className="h-2 w-2 shrink-0 rounded-full bg-brand" />
              {isAr ? "منيوك الجاهز يبدأ بصوتك" : "Build your menu by voice"}
            </div>
            <h1 className="mt-5 font-display text-4xl font-semibold tracking-tight sm:text-5xl lg:text-6xl" data-hero-item>
              {isAr ? "سوي منيو مطعمك خلال دقائق... بدون تعب" : "Create your restaurant menu in minutes, without the hassle."}
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-8 text-ash" data-hero-item>
              {isAr
                ? "بدل إدخال كل صنف يدوي، احجي المنيو بصوتك وخلي النظام يرتب كلشي عنك."
                : "Skip manual item entry. Speak your menu and let the system structure it for you."}
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-4" data-hero-item>
              <Link href="/auth/register" className={cn(landingCtaPrimary)} data-hover="button">
                {isAr ? "ابدأ الآن مجاناً" : "Start free now"}
              </Link>
              <a href="#demo" className={cn(landingCtaSecondary)} data-hover="button">
                {isAr ? "شوف مثال حقيقي" : "See a real demo"}
              </a>
            </div>
            <div className="mt-7 flex flex-wrap gap-2" data-hero-item>
              {heroHighlights.map((item) => (
                <span key={item.en} className="rounded-full border border-black/5 bg-white px-3 py-1.5 text-xs text-ash shadow-sm">
                  {L(item)}
                </span>
              ))}
            </div>
          </div>
          <div className="space-y-4">
            <div className="rounded-xl border border-black/5 bg-white/90 px-4 py-3 shadow-soft backdrop-blur">
              <div className="flex flex-wrap items-center gap-2 text-xs text-ash">
                {demoFlowSteps.map((item, idx) => (
                  <div key={item.id} className={`flex items-center gap-2 ${idx % 2 === 0 ? "translate-y-0" : "translate-y-[1px]"}`}>
                    <button
                      type="button"
                      onClick={() => setDemoStep(item.id)}
                      className={`rounded-full px-2 py-1 transition ${demoStep === item.id ? "bg-mist text-ink" : "bg-sand/40 text-graphite"}`}
                    >
                      {isAr ? item.ar : item.en}
                    </button>
                    {idx < demoFlowSteps.length - 1 ? <span className="text-silver">→</span> : null}
                  </div>
                ))}
              </div>
              <div className="mt-2 flex items-center justify-between">
                <p className="text-[11px] text-ash">{isAr ? `مباشر: ${liveEvent}` : `Live: ${liveEvent}`}</p>
                <button
                  type="button"
                  onClick={() => setDemoStep(0)}
                  className="rounded border border-black/10 px-2 py-1 text-[11px] text-graphite hover:bg-mist"
                >
                  {isAr ? "إعادة العرض" : "Replay demo"}
                </button>
              </div>
            </div>
            <div
              ref={heroImageRef}
              className="relative overflow-hidden rounded-2xl border border-black/5 bg-gradient-to-br from-white via-paper to-sand/35 p-4 shadow-card"
              data-hover="card"
            >
              <div className="absolute -left-10 -top-10 h-40 w-40 rounded-full bg-brand/10 blur-3xl" aria-hidden />
              <div className="absolute -bottom-10 -right-10 h-40 w-40 rounded-full bg-sage/20 blur-3xl" aria-hidden />
              <HeroProductVisual liveOrders={liveOrders} liveStatus={liveStatus} menuPrice={menuPrice} isAr={isAr} demoStep={demoStep} />
            </div>
          </div>
        </section>

        <section className="border-y border-black/5 bg-white" id="social-proof">
          <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8" data-reveal>
            <p className="text-xs font-medium tracking-[0.18em] text-brand uppercase">{isAr ? "يثق بها ملاك مطاعم وفرق تشغيل" : "Trusted by restaurant owners and operators"}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {trustedBrands.map((brand, idx) => (
                <span
                  key={brand}
                  className={`rounded-md border border-black/5 px-3 py-1.5 text-xs text-ash ${idx % 2 === 0 ? "bg-mist/40" : "bg-white"}`}
                >
                  {brand}
                </span>
              ))}
            </div>
            <div className="mt-6 hidden grid gap-3 sm:grid-cols-3" data-stagger="impact-stats">
              {impactStats.map((stat, idx) => (
                <article
                  key={stat.label.en}
                  className={`rounded-lg border border-black/5 p-4 ${idx === 1 ? "bg-mist" : "bg-white"}`}
                  data-stagger-item
                  data-hover="card"
                >
                  <p className="text-xs text-ash">{L(stat.label)}</p>
                  <p className="mt-1 text-lg font-semibold text-ink">{L(stat.value)}</p>
                </article>
              ))}
            </div>
            <p className="mt-3 hidden text-[11px] text-ash">{isAr ? "الأرقام تختلف حسب الموقع وجودة القائمة ونمط التشغيل." : "Benchmarks vary by location, menu quality, and service model."}</p>
          </div>
        </section>

        <section id="problem" className="border-t border-black/5 bg-mist/40">
          <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8" data-reveal>
            <div className="relative grid gap-8 lg:grid-cols-2 lg:gap-10">
              <div className="hidden lg:block absolute inset-y-2 left-1/2 w-px -translate-x-1/2 bg-gradient-to-b from-transparent via-brand/35 to-transparent" aria-hidden />

              <div className="space-y-6 lg:pe-8">
                <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-brand">
                  <span className="h-1 w-6 rounded-full bg-brand" aria-hidden />
                  {isAr ? "المشكلة" : "The problem"}
                </p>
                <h2 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
                  {isAr ? "مطاعم كثيرة تخسر وقتاً ومبيعات بسبب طريقة عرض وطلب قديمة." : "Too many restaurants lose time and orders because their menu experience still feels old."}
                </h2>
                <div className="grid gap-4" data-stagger="problem-cards">
                  {solutionRows.map((row) => (
                    <article
                      key={`problem-${row.problem.en}`}
                      className="rounded-xl border border-black/10 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-brand/25 hover:shadow-soft"
                      data-stagger-item
                      data-hover="card"
                    >
                      <div className="mb-4 inline-flex rounded-md bg-brand/12 px-3 py-1 text-xs font-medium text-brand">
                        {isAr ? "ألم يومي" : "Daily pain"}
                      </div>
                      <h3 className="text-lg font-semibold text-ink">{L(row.problem)}</h3>
                      <p className="mt-3 text-sm leading-7 text-ash">
                        {row.problem.en === "WhatsApp orders get messy fast"
                          ? isAr
                            ? "الطلبات تضيع بين الرسائل، والفريق يعيد نفس الشرح يومياً."
                            : "Orders get lost in chats, and staff repeat the same answers."
                          : row.problem.en === "Printed menus go out of date"
                            ? isAr
                              ? "الأسعار تتأخر بالتحديث، والأصناف النافدة تربك الخدمة."
                              : "Prices stay outdated and sold-out items slow service."
                            : isAr
                              ? "الزبون يتوه في قائمة مزدحمة، فيتأخر القرار."
                              : "Guests struggle with cluttered menus and delay ordering."}
                      </p>
                    </article>
                  ))}
                </div>
              </div>

              <div
                className="solution-panel space-y-6 rounded-2xl border-2 border-[color:var(--brand-red)] bg-[color:var(--brand-red)] p-6 shadow-card lg:ps-8"
                style={{ backgroundColor: "var(--brand-red)", color: "#fff" }}
                data-solution-panel
              >
                <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-white/90">
                  <span className="h-1 w-6 rounded-full bg-white" aria-hidden />
                  {isAr ? "الحل" : "The solution"}
                </p>
                <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl [&_span]:text-white">
                  <span className="font-semibold text-white">{isAr ? "طاولة" : "Tawlah"}</span>{" "}
                  <span className="text-white">
                    {isAr ? "تجعل القائمة والطلب والتحديث أسرع بكثير." : "makes menus, updates, and ordering dramatically simpler."}
                  </span>
                </h2>
                <p className="text-base leading-7 text-white/95">
                  {isAr
                    ? "بدلاً من وقت يضيع في شرح متكرر وقائمة لا تقنع، طاولة تنقل مطعمك من فوضى التشغيل إلى تجربة طلب واضحة تدفع الزبون للقرار أسرع وتمنح فريقك تحكم فعلي."
                    : "Instead of time lost repeating explanations with a menu that does not convince, Tawlah moves your restaurant from day-to-day chaos to a clear ordering flow that converts faster and gives your team real control."}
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
                <div className="flex flex-wrap gap-3 pt-1">
                  <Link href="/auth/register" className={cn(landingCtaPrimaryOnDark)} data-hover="button">
                    {isAr ? "ابدأ الآن" : "Start now"}
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        <div>
          <BeforeAfterSection />
        </div>

        <section id="how-it-works" className="border-t border-black/5 bg-white">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8 lg:translate-y-1">
            <h2 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl" data-reveal>
              {isAr ? "3 خطوات بسيطة ويكون عندك منيو جاهز" : "Three simple steps to launch your menu"}
            </h2>
            <div className="mt-8 grid gap-6" data-stagger="steps">
              {stepFlow.map((step, index) => (
                <article
                  key={step.id}
                  className={`group grid items-center gap-6 rounded-xl border p-5 transition md:grid-cols-[auto_1fr_220px] md:p-6 hover:bg-white ${
                    activeStepId === step.id ? "border-brand/35 bg-white" : "border-black/5 bg-mist/40"
                  }`}
                  data-stagger-item
                  data-hover="card"
                  onMouseEnter={() => setActiveStepId(step.id)}
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand text-sm font-semibold text-white">
                      {step.id}
                    </span>
                    {index < stepFlow.length - 1 ? <span className="hidden h-px w-12 bg-silver md:block" aria-hidden /> : null}
                  </div>
                  <div>
                    <h3 className="text-lg font-medium text-ink">{L(step.title)}</h3>
                    <p className="mt-1 text-sm text-ash">{L(step.detail)}</p>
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

        <section id="features" className="border-t border-brand/15 bg-gradient-to-b from-paper via-white to-paper">
          <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8" data-reveal>
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand">{isAr ? "المميزات" : "Features"}</p>
              <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
                {isAr ? "كلشي تحتاجه حتى يطلع منيوك بشكل احترافي" : "Everything you need for a polished digital menu"}
              </h2>
              <div className="mt-4 h-1 w-24 rounded-full bg-brand/80" aria-hidden />
            </div>
            <div className="mt-10 grid gap-4 lg:grid-cols-3" data-stagger="feature-cards">
              {featureCards.map((card, index) => (
                <article
                  key={card.title.en}
                  className={`rounded-xl border p-6 transition hover:-translate-y-0.5 hover:shadow-card ${
                    index === 1
                      ? "border-brand/60 bg-[color:var(--brand-red)] text-white"
                      : "border-black/10 bg-white hover:border-brand/30"
                  }`}
                  data-stagger-item
                  data-hover="card"
                >
                  <div
                    className={`mb-5 flex h-11 w-11 items-center justify-center rounded-lg text-lg ${
                      index === 1 ? "bg-white/15 text-white" : "bg-brand/10 text-brand"
                    }`}
                  >
                    {index === 0 ? "QR" : index === 1 ? "++" : "UI"}
                  </div>
                  <h3 className={`text-lg font-semibold ${index === 1 ? "text-white" : "text-ink"}`}>{L(card.title)}</h3>
                  <p className={`mt-3 text-sm leading-7 ${index === 1 ? "text-white/90" : "text-ash"}`}>{L(card.body)}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="demo" className="border-t border-black/5 bg-white">
          <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8 lg:-translate-y-1" data-reveal>
            <div className="grid items-center gap-8 lg:grid-cols-[0.9fr_1.1fr]">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand">{isAr ? "التجربة" : "Demo"}</p>
                <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
                  {isAr ? "هذا مثال حقيقي شلون راح يطلع منيوك" : "This is how your menu will look in real use"}
                </h2>
                <p className="mt-4 text-base leading-8 text-ash">
                  {isAr
                    ? "شوف بنفسك البساطة والشكل النظيف. هذا بالضبط اللي راح ياخذه مطعمك."
                    : "See the clean look and simple flow your restaurant gets."}
                </p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <Link href="/auth/register" className={cn(landingCtaPrimary)} data-hover="button">
                    {isAr ? "ابدأ الآن مجاناً" : "Start free now"}
                  </Link>
                  <a href="#hero" className={cn(landingCtaSecondary)} data-hover="button">
                    {isAr ? "شاهد المثال" : "View demo"}
                  </a>
                </div>
              </div>
              <div className="rounded-2xl border border-black/5 bg-gradient-to-br from-mist/60 to-white p-5 shadow-soft" data-hover="card">
                <div className="rounded-2xl border border-black/5 bg-white p-4">
                  <div className="mb-4 flex items-center justify-between">
                    <p className="text-sm font-semibold text-ink">{isAr ? "الذي ستجربه" : "What you’ll experience"}</p>
                    <span className="rounded-full bg-brand/10 px-3 py-1 text-xs font-medium text-brand">
                      {isAr ? "حي" : "Live"}
                    </span>
                  </div>
                  <div className="space-y-3">
                    {[
                      isAr ? "معاينة منيو سريع وواضح على الجوال" : "A fast, clean mobile menu preview",
                      isAr ? "انتقال من التصفح إلى الطلب بدون تشتيت" : "A smoother path from browsing to ordering",
                      isAr ? "لوحة تحكم توضّح ما يحدث لحظة بلحظة" : "A dashboard view that shows what happens in real time",
                    ].map((line) => (
                      <div key={line} className="flex items-start gap-3 rounded-2xl border border-black/5 bg-mist/40 px-4 py-3 text-sm text-graphite">
                        <span className="mt-0.5 h-2 w-2 rounded-full bg-brand" />
                        <span>{line}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="how-it-works-legacy" className="hidden border-t border-black/5 bg-white">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8 lg:translate-y-1">
            <h2 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl" data-reveal>{isAr ? "كيف تعمل" : "How it works"}</h2>
            <p className="mt-2 text-sm text-ash">{isAr ? "ثلاث خطوات فقط للانتقال من الفوضى إلى تجربة بيع مرتبة." : "Just three steps to move from chaos to a polished selling experience."}</p>
            <div className="mt-8 grid gap-6" data-stagger="steps">
              {stepFlow.map((step, index) => (
                <article
                  key={step.id}
                  className={`group grid items-center gap-6 rounded-xl border p-5 transition md:grid-cols-[auto_1fr_220px] md:p-6 hover:bg-white ${
                    activeStepId === step.id ? "border-brand/35 bg-white" : "border-black/5 bg-mist/40"
                  }`}
                  data-stagger-item
                  data-hover="card"
                  onMouseEnter={() => setActiveStepId(step.id)}
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand text-sm font-semibold text-white">
                      {step.id}
                    </span>
                    {index < stepFlow.length - 1 ? <span className="hidden h-px w-12 bg-silver md:block" aria-hidden /> : null}
                  </div>
                  <div>
                    <h3 className="text-lg font-medium text-ink">{L(step.title)}</h3>
                    <p className="mt-1 text-sm text-ash">{L(step.detail)}</p>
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

        <section id="pricing" className="border-t border-brand/15 bg-gradient-to-b from-paper to-white">
          <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8" data-reveal>
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand">{isAr ? "الأسعار" : "Pricing"}</p>
              <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
                {isAr ? "خطط مرنة تناسب حجم مطعمك" : "Flexible plans that fit your restaurant size"}
              </h2>
              <p className="mt-4 text-base leading-7 text-ash">
                {isAr
                  ? "ابدأ بسرعة مع طاولة، ثم طوّر اشتراكك عندما تحتاج قوائم أكثر وتحكم أوسع."
                  : "Launch quickly with Tawlah, then upgrade when you need more menus and deeper control."}
              </p>
            </div>
            <div className="mt-10 grid gap-4 lg:grid-cols-2" data-stagger="pricing-cards">
              {landingPricingPlans.map((plan) => (
                <article
                  key={plan.id}
                  className={`rounded-xl border p-6 transition hover:-translate-y-0.5 hover:shadow-card ${
                    plan.highlight ? "border-brand/70 bg-[color:var(--brand-red)] text-white" : "border-black/10 bg-white"
                  }`}
                  data-stagger-item
                  data-hover="card"
                >
                  <p className={`inline-flex rounded-md px-2.5 py-1 text-xs font-semibold uppercase tracking-[0.12em] ${
                    plan.highlight ? "bg-white/15 text-white" : "bg-brand/10 text-brand"
                  }`}>
                    {L(plan.badge)}
                  </p>
                  <div className="mt-4 flex items-end gap-2">
                    <h3 className={`text-3xl font-semibold tracking-tight ${plan.highlight ? "text-white" : "text-ink"}`}>{plan.price}</h3>
                    <span className={`pb-1 text-sm ${plan.highlight ? "text-white/85" : "text-ash"}`}>{L(plan.period)}</span>
                  </div>
                  <p className={`mt-3 text-sm leading-7 ${plan.highlight ? "text-white/90" : "text-ash"}`}>{L(plan.summary)}</p>

                  <ul className="mt-5 space-y-2">
                    {(isAr ? plan.features.ar : plan.features.en).map((feature) => (
                      <li key={feature} className={`flex items-start gap-2 text-sm ${plan.highlight ? "text-white/95" : "text-graphite"}`}>
                        <span className={`mt-0.5 font-semibold ${plan.highlight ? "text-white" : "text-brand"}`}>✓</span>
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <Link
                    href="/auth/register"
                    className={cn("mt-7 w-full", plan.highlight ? landingCtaPrimaryOnDark : landingCtaPrimary)}
                    data-hover="button"
                  >
                    {isAr ? "أنشئ حسابك الآن" : "Create your account"}
                  </Link>
                </article>
              ))}
            </div>

            <div className="mt-8 rounded-xl border border-brand/20 bg-brand/5 p-5 sm:p-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-semibold text-ink">{isAr ? "جاهز تبدأ مع طاولة؟" : "Ready to start with Tawlah?"}</p>
                  <p className="mt-1 text-sm text-ash">
                    {isAr
                      ? "أنشئ حسابك المجاني الآن، وابدأ تحويل قائمتك إلى تجربة طلب أسرع خلال دقائق."
                      : "Create your free account now and turn your menu into a faster ordering experience in minutes."}
                  </p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <Link href="/auth/register" className={cn(landingCtaPrimarySm)} data-hover="button">
                    {isAr ? "إنشاء حساب مجاني" : "Create free account"}
                  </Link>
                  <Link href="/pricing" className={cn(landingCtaSecondary)} data-hover="button">
                    {isAr ? "تفاصيل الاشتراكات" : "Subscription details"}
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="preview" className="hidden border-t border-black/5 bg-mist/40/60">
          <div className="mx-auto max-w-6xl px-4 py-18 sm:px-6 lg:px-8 lg:-translate-y-1" data-reveal>
            <h2 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{isAr ? "داخل المنتج" : "Inside the product"}</h2>
            <p className="mt-2 text-sm text-ash">
              {isAr ? "شاهد كيف تتحول التعديلات والطلبات إلى تشغيل أوضح وأسرع." : "See how edits, orders, and operations come together in one cleaner flow."}
            </p>
            <div className="mt-6 inline-flex rounded-md border border-black/5 bg-white p-1">
              {previewTabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`rounded-md px-3 py-2 text-sm transition ${
                    activeTab === tab.id ? "bg-brand text-white" : "text-ash hover:bg-mist"
                  }`}
                  data-hover="button"
                >
                  {L(tab.label)}
                </button>
              ))}
            </div>
            <div className="mt-8 grid items-center gap-8 lg:grid-cols-[0.9fr_1.1fr]">
              <div>
                <h3 className="text-xl font-semibold text-ink">{L(activePreview.title)}</h3>
                <p className="mt-3 text-ash">{L(activePreview.description)}</p>
                <p className="mt-2 text-xs text-ash">{isAr ? `آخر حدث: ${liveEvent}` : `Latest event: ${liveEvent}`}</p>
                <dl className="mt-6 space-y-3">
                  {proof.map((item) => (
                    <div key={item.label.en} className="flex items-center justify-between border-b border-black/5 pb-2">
                      <dt className="text-sm text-ash">{L(item.label)}</dt>
                      <dd className="text-sm font-medium text-ink">{L(item.value)}</dd>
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

        <section className="hidden border-t border-black/5 bg-white">
          <div className="mx-auto max-w-6xl px-4 py-18 sm:px-6 lg:px-8" data-reveal>
            <h2 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{isAr ? "دليل ثقة" : "Social proof"}</h2>
            <div className="mt-8 grid gap-4 md:grid-cols-3">
              <blockquote className={`rounded-xl border bg-white p-5 text-sm leading-6 text-graphite ${activeQuote === 0 ? "border-brand/35" : "border-black/5"}`} data-hover="card">
                <div className="mb-3 flex items-center gap-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-mist text-xs font-semibold text-graphite">RM</span>
                  <span className="text-xs text-ash">{isAr ? "مدير مطعم" : "Restaurant manager"}</span>
                </div>
                {isAr ? '"نقدر نحدّث الأطباق خلال دقائق قبل الذروة."' : '"We can update dishes in minutes before peak hours."'}
                <p className="mt-2 text-[11px] text-ash">{isAr ? "قبل دقيقتين" : "2 min ago"}</p>
              </blockquote>
              <blockquote className={`rounded-xl border bg-white p-5 text-sm leading-6 text-graphite ${activeQuote === 1 ? "border-brand/35" : "border-black/5"}`} data-hover="card">
                <div className="mb-3 flex items-center gap-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-mist text-xs font-semibold text-graphite">OL</span>
                  <span className="text-xs text-ash">{isAr ? "مسؤول التشغيل" : "Operations lead"}</span>
                </div>
                {isAr ? '"منيو QR خفّض تكاليف الطباعة في فروعنا."' : '"The QR menu reduced printing costs across our branches."'}
                <p className="mt-2 text-[11px] text-ash">{isAr ? "الآن" : "just now"}</p>
              </blockquote>
              <blockquote className={`rounded-xl border bg-white p-5 text-sm leading-6 text-graphite ${activeQuote === 2 ? "border-brand/35" : "border-black/5"}`} data-hover="card">
                <div className="mb-3 flex items-center gap-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-mist text-xs font-semibold text-graphite">CO</span>
                  <span className="text-xs text-ash">{isAr ? "صاحب مقهى" : "Cafe owner"}</span>
                </div>
                {isAr ? '"الزبائن يلقون اللي يريدوه أسرع، والخدمة صارت أسلس."' : '"Guests find what they need faster, so service is smoother."'}
                <p className="mt-2 text-[11px] text-ash">{isAr ? "منذ 5 دقائق" : "5 min ago"}</p>
              </blockquote>
            </div>
          </div>
        </section>

        <section className="border-t border-black/5 bg-gradient-to-b from-white to-paper">
          <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8" data-reveal>
            <div className="rounded-2xl border border-black/5 bg-white px-6 py-14 text-center shadow-[0_30px_80px_rgba(0,0,0,0.06)] sm:px-10">
            <h2 className="text-3xl font-semibold tracking-tight text-ink">{isAr ? "لا تضيع وقتك بعد" : "Stop wasting time on manual menu setup"}</h2>
            <p className="mx-auto mt-3 max-w-2xl text-ash">
              {isAr ? "سوي منيوك خلال دقائق وخلي شغلك يبين بشكل احترافي." : "Launch your menu in minutes and present your business professionally."}
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <Link href="/auth/register" className={cn(landingCtaPrimaryLg)} data-hover="button">
                {isAr ? "ابدأ الآن" : "Start now"}
              </Link>
              <a href="#demo" className={cn(landingCtaSecondaryMuted)} data-hover="button">
                {isAr ? "شاهد المثال" : "View demo"}
              </a>
            </div>
            <p className="mt-4 text-sm text-ash">{isAr ? "بدون إعداد معقد." : "No complicated setup."}</p>
            </div>
          </div>
        </section>
      </main>

      <LandingFooter year={year} />
    </div>
  );
}
