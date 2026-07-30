"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { gsap, registerLandingGsap } from "../../lib/landing/gsapClient";
import { BeforeAfterSection } from "./BeforeAfterSection";
import { LandingFooter } from "./LandingFooter";
import { LandingNav } from "./LandingNav";
import { LandingProductDemo } from "./LandingProductDemo";
import { LandingWhatsAppButton } from "./LandingWhatsAppButton";
import { RestaurantsSection } from "./RestaurantsSection";
import { ShowcaseMenusSection } from "./ShowcaseMenusSection";
import { useLandingPartners } from "../../lib/landing/useLandingPartners";
import { useLandingSections } from "../../lib/landing/useLandingSections";
import { useShowcasePartners } from "../../lib/landing/useShowcasePartners";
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
import { formatMenuCurrency } from "../../lib/currencyFormat";
import { getPlanCatalog } from "../../lib/saas/planCatalog";

const stepFlow = [
  {
    id: "1",
    title: { en: "Create your menu", ar: "أنشئ القائمة" },
    detail: {
      en: "Add dishes and prices in minutes — or upload a photo and review what AI fills in.",
      ar: "أضف الأصناف والأسعار خلال دقائق — أو ارفع صورة وراجع ما يعبّئه الذكاء الاصطناعي.",
    },
  },
  {
    id: "2",
    title: { en: "Match your brand", ar: "خصّص الهوية" },
    detail: {
      en: "Pick a template, add your logo and colors, then publish a look that feels like your restaurant.",
      ar: "اختر قالباً، أضف شعارك وألوانك، وانشر مظهراً يعكس هوية مطعمك.",
    },
  },
  {
    id: "3",
    title: { en: "Share & take orders", ar: "انشر واستقبل الطلبات" },
    detail: {
      en: "Print a QR, share one link, and manage every order from a single dashboard.",
      ar: "اطبع QR، شارك رابطاً واحداً، وأدر كل الطلبات من لوحة واحدة.",
    },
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
    title: { en: "Digital menu", ar: "المنيو الرقمي" },
    body: {
      en: "Create a branded digital menu reachable by QR or direct link — no app download. Update prices, add or hide items instantly for every guest.",
      ar: "أنشئ منيو رقمياً احترافياً يُفتح عبر QR أو رابط مباشر دون تطبيق. حدّث الأسعار وأضف أو أخفِ الأصناف فوراً لجميع الزبائن.",
    },
    icon: "01",
    highlight: true,
  },
  {
    title: { en: "AI menu creation", ar: "إنشاء المنيو بالذكاء الاصطناعي" },
    body: {
      en: "Build a full menu in minutes from photos or PDF files — AI extracts items into structured data so you review instead of retyping everything.",
      ar: "أنشئ منيو كاملاً خلال دقائق من الصور أو ملفات PDF — الذكاء الاصطناعي يستخرج الأصناف إلى بيانات منظمة لتراجعها بدل الإدخال اليدوي.",
    },
    icon: "02",
    badge: { en: "AI", ar: "AI" },
  },
  {
    title: { en: "Order management", ar: "إدارة الطلبات" },
    body: {
      en: "Receive dine-in and takeaway orders from the menu, send them to the kitchen, track them from the dashboard, and print tickets when a printer is connected — plus WhatsApp routing when you need it.",
      ar: "استقبل الطلبات داخل المطعم وخارجه من المنيو، أرسلها للمطبخ، تابعها من لوحة التحكم، واطبع الفواتير عند ربط الطابعة — مع دعم واتساب عند الحاجة.",
    },
    icon: "03",
  },
  {
    title: { en: "Customer CRM", ar: "إدارة العملاء (CRM)" },
    body: {
      en: "Automatically build a guest database with order history, visit count, average order value, favorite dishes, and last visit — ready for offers and long-term relationships.",
      ar: "ابنِ قاعدة بيانات للعملاء تلقائياً: سجل الطلبات، عدد الزيارات، متوسط قيمة الطلب، الأطباق المفضلة، وآخر زيارة — لتقديم عروض مخصصة وبناء علاقة أطول.",
    },
    icon: "04",
  },
  {
    title: { en: "Loyalty program", ar: "نظام الولاء" },
    body: {
      en: "Run an integrated points, rewards, and discounts program that brings guests back and raises retention.",
      ar: "برنامج ولاء متكامل بالنقاط والمكافآت والخصومات يشجّع الزبائن على العودة ويرفع معدل الاحتفاظ بهم.",
    },
    icon: "05",
  },
  {
    title: { en: "Guest experience ratings", ar: "تقييم تجربة العملاء" },
    body: {
      en: "Let guests rate food, service, cleanliness, and the overall experience — then collect feedback that helps you improve every day.",
      ar: "مكّن الزبائن من تقييم الطعام والخدمة والنظافة والتجربة العامة، واجمع الملاحظات والاقتراحات لتحسين مستوى الخدمة باستمرار.",
    },
    icon: "06",
  },
  {
    title: { en: "Analytics & reports", ar: "التحليلات والتقارير" },
    body: {
      en: "See visitors, QR scans, top viewed and ordered items, peak hours, average order value, active guests, revenue, and growth — decisions grounded in real data.",
      ar: "اعرض عدد الزوار، مسح QR، أكثر الأصناف مشاهدة وطلباً، ساعات الذروة، متوسط الطلب، العملاء الأكثر نشاطاً، الإيرادات، ومعدل نمو الطلبات — قرارات مبنية على الواقع.",
    },
    icon: "07",
  },
  {
    title: { en: "AI insights", ar: "الذكاء الاصطناعي" },
    body: {
      en: "Beyond charts: get practical suggestions on pricing, dish descriptions, offers, guest behavior, and ways to raise average order value.",
      ar: "لا نعرض البيانات فحسب — نقدّم اقتراحات عملية لتحسين الأسعار، ووصف الأطباق، والعروض، وتحليل سلوك العملاء، ورفع متوسط قيمة الطلب.",
    },
    icon: "08",
  },
  {
    title: { en: "Full customization", ar: "التخصيص الكامل" },
    body: {
      en: "Control brand identity, colors, fonts, banners, images, and themes — including seasonal looks for Ramadan, holidays, and New Year without redesigning from scratch.",
      ar: "حرّية كاملة في الهوية البصرية والألوان والخطوط والبنرات والصور والثيمات — مع ثيمات للمناسبات مثل رمضان والأعياد ورأس السنة دون إعادة تصميم المنيو كل مرة.",
    },
    icon: "09",
  },
  {
    title: { en: "Role-based dashboards", ar: "لوحات التحكم" },
    body: {
      en: "Separate dashboards for owners (performance, analytics, reports) and cashiers (orders, invoices, printing) so daily work stays organized.",
      ar: "لوحات مخصصة لكل دور: للمالك لمتابعة الأداء والتحليلات والتقارير، وللكاشير لإدارة الطلبات والفواتير والطباعة — سير عمل أوضح وأسهل.",
    },
    icon: "10",
  },
];

const menuData = {
  en: {
    back: "Back",
    prepTime: "25 Min",
    title: "Chef's Special Burger",
    badgeNew: "NEW",
    description: "Grilled beef patty, cheddar cheese sauce, red onions, caramelized onions, and pickles.",
    priceLabel: "Single $25.00 per burger",
    diet: {
      soybean: "Soybean",
      egg: "Egg",
      onion: "Onion"
    },
    removeTitle: "Remove Ingredients",
    ingredients: {
      tomato: "Tomato",
      cheese: "Cheese",
      pickle: "Pickle",
      egg: "Egg"
    },
    sauceTitle: "Sauce Choice (Max 2)",
    required: "Required",
    sauces: {
      bbq: "Homemade BBQ",
      ranch: "Ranch"
    },
    quantity: "Quantity",
    addToCart: "Add to Cart",
    tipTitle: "Support with tip",
    customAmount: "Custom amount",
    paymentTitle: "Select Payment Method",
    payments: {
      online: "Online Payment",
      cash: "Cash",
      card: "Credit/Debit Card"
    },
    qrScanMe: "Scan Menu"
  },
  ar: {
    back: "رجوع",
    prepTime: "٢٥ دقيقة",
    title: "برجر الشيف الخاص",
    badgeNew: "جديد",
    description: "شريحة لحم بقري مشوي، صلصة جبنة تشيدر، بصل أحمر، بصل مكرمل، ومخلل.",
    priceLabel: "فردي بقيمة $25.00 للبرجر",
    diet: {
      soybean: "صويا",
      egg: "بيض",
      onion: "بصل"
    },
    removeTitle: "إزالة المكونات",
    ingredients: {
      tomato: "طماطم",
      cheese: "جبنة",
      pickle: "مخلل",
      egg: "بيض"
    },
    sauceTitle: "اختيار الصلصة (الأقصى ٢)",
    required: "إجباري",
    sauces: {
      bbq: "صلصة باربكيو منزلية",
      ranch: "صلصة رانش"
    },
    quantity: "الكمية",
    addToCart: "إضافة إلى السلة",
    tipTitle: "دعم البقشيش",
    customAmount: "مبلغ مخصص",
    paymentTitle: "اختر طريقة الدفع",
    payments: {
      online: "دفع إلكتروني",
      cash: "نقدي",
      card: "بطاقة ائتمانية"
    },
    qrScanMe: "مسح المنيو"
  }
};

function HeroProductVisual({ isAr }) {
  const [removedIngredients, setRemovedIngredients] = useState([]);
  const [bbqCount, setBbqCount] = useState(0);
  const [ranchCount, setRanchCount] = useState(0);
  const [tipPercent, setTipPercent] = useState(10); // default 10%
  const [customTip, setCustomTip] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("online");
  const [quantity, setQuantity] = useState(1);
  const [isScanning, setIsScanning] = useState(false);
  const [showScanSuccess, setShowScanSuccess] = useState(false);

  const langKey = isAr ? "ar" : "en";

  const toggleIngredient = (ing) => {
    setRemovedIngredients((current) =>
      current.includes(ing) ? current.filter((i) => i !== ing) : [...current, ing]
    );
  };

  const triggerScan = () => {
    if (isScanning) return;
    setIsScanning(true);
    setShowScanSuccess(false);
    setTimeout(() => {
      setIsScanning(false);
      setShowScanSuccess(true);
      setTimeout(() => {
        setShowScanSuccess(false);
      }, 2500);
    }, 1500);
  };

  // Pricing math
  const basePrice = 25.00;
  const unitPrice = basePrice + (bbqCount * 2.00);
  const subtotal = unitPrice * quantity;
  const tipAmount = tipPercent
    ? (subtotal * tipPercent / 100)
    : (parseFloat(customTip) || 0);
  const totalPrice = subtotal + tipAmount;

  return (
    <div className="relative overflow-visible py-4 px-2 w-full max-w-[400px] mx-auto select-none">
      {/* Custom Keyframe Styles */}
      <style dangerouslySetInnerHTML={{
        __html: `
        @keyframes scanLaser {
          0% { top: 0%; opacity: 0.7; }
          50% { top: 50%; opacity: 1; }
          100% { top: 100%; opacity: 0.7; }
        }
        .animate-scan {
          animation: scanLaser 1.5s ease-in-out infinite;
        }
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}} />

      {/* Floating Card 1: Support with tip (Top-Left) */}
      <div
        data-hero-float-card
        className="absolute -left-2 sm:-left-6 top-[4%] z-10 w-[150px] sm:w-[170px] rounded-2xl border border-black/5 bg-white/95 p-3 shadow-card text-zinc-900 animate-[safrahLandingFloat_6s_ease-in-out_infinite_reverse]"
        dir={isAr ? "rtl" : "ltr"}
      >
        <p className="text-[9px] font-bold text-zinc-400 uppercase tracking-wider">
          {menuData[langKey].tipTitle}
        </p>
        <div className="mt-2 grid grid-cols-3 gap-1">
          {[5, 10, 20].map((pct) => (
            <button
              key={pct}
              type="button"
              onClick={() => {
                setTipPercent(pct);
                setCustomTip("");
              }}
              className={cn(
                "flex flex-col items-center justify-center rounded-lg border py-1 transition-all duration-200",
                tipPercent === pct
                  ? "border-brand bg-brand/8 text-brand font-semibold shadow-sm scale-105"
                  : "border-black/5 bg-zinc-50 text-zinc-650 hover:bg-zinc-100"
              )}
            >
              <span className="text-[10px]">%{pct}</span>
              <span className="text-[7.5px] opacity-75">${(25 * pct / 100).toFixed(2)}</span>
            </button>
          ))}
        </div>

        <div className="mt-2">
          <div className="relative rounded-lg border border-black/5 bg-zinc-50 px-2.5 py-1.5 focus-within:border-brand/40 focus-within:bg-white transition-all">
            <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-zinc-400 font-sans">$</span>
            <input
              type="number"
              placeholder={menuData[langKey].customAmount}
              value={customTip}
              onChange={(e) => {
                setTipPercent(null);
                setCustomTip(e.target.value);
              }}
              className="w-full bg-transparent pl-2.5 text-right text-[10px] text-zinc-805 outline-none placeholder:text-zinc-400"
            />
          </div>
        </div>
      </div>

      {/* Floating Card 2: Select Payment Method (Bottom-Left) */}
      <div
        className="absolute -left-4 sm:-left-8 bottom-[4%] z-10 w-[150px] sm:w-[170px] rounded-2xl border border-black/5 bg-white/95 p-3 shadow-card text-zinc-900 animate-[safrahLandingFloat_8s_ease-in-out_infinite]"
        dir={isAr ? "rtl" : "ltr"}
      >
        <p className="text-[9px] font-bold text-zinc-400 uppercase tracking-wider">
          {menuData[langKey].paymentTitle}
        </p>
        <div className="mt-2 space-y-1">
          {[
            { id: "online", icon: "🌐" },
            { id: "cash", icon: "💵" },
            { id: "card", icon: "💳" }
          ].map((pm) => (
            <button
              key={pm.id}
              type="button"
              onClick={() => setPaymentMethod(pm.id)}
              className={cn(
                "flex w-full items-center gap-1.5 rounded-lg border px-2 py-1 text-left text-xs transition-all duration-200",
                paymentMethod === pm.id
                  ? "border-brand bg-brand/5 text-brand font-semibold shadow-sm"
                  : "border-black/5 bg-zinc-50 text-zinc-650 hover:bg-zinc-100"
              )}
            >
              <span className="text-xs">{pm.icon}</span>
              <span className="flex-1 text-[9px] truncate text-start ml-1">{menuData[langKey].payments[pm.id]}</span>
              {paymentMethod === pm.id && <span className="h-1 w-1 rounded-full bg-brand" />}
            </button>
          ))}
        </div>
      </div>

      {/* Center Phone Container */}
      <div className="relative mx-auto z-20 w-auto h-[450px] sm:h-[490px] aspect-[9/18.5] rounded-[2.2rem] border-[4.5px] border-zinc-900 bg-zinc-950 p-[0.3rem] shadow-[0_15px_40px_rgba(17,19,21,0.12)] select-none">

        {/* Screen */}
        <div className="relative h-full w-full overflow-hidden rounded-[1.85rem] bg-white text-zinc-900 flex flex-col">

          {/* Notch */}
          <div className="absolute top-1.5 left-1/2 -translate-y-1/2 w-18 h-3.2 bg-zinc-950 rounded-full z-30 flex items-center justify-center">
            <div className="w-0.8 h-0.8 rounded-full bg-zinc-800 ml-2.5" />
          </div>

          {/* Scan Laser effect */}
          {isScanning && (
            <div className="absolute left-0 w-full h-[2.5px] bg-brand shadow-[0_0_10px_#dc2521] z-50 animate-scan pointer-events-none" />
          )}

          {/* Scan success message */}
          {showScanSuccess && (
            <div className="absolute top-6 inset-x-2 bg-emerald-500 text-white text-[8px] py-1 px-1.5 rounded-md text-center font-bold shadow-lg z-50 animate-bounce flex items-center justify-center gap-0.5">
              <span>✓</span>
              <span>{isAr ? "تم مسح القائمة بنجاح!" : "Menu scanned successfully!"}</span>
            </div>
          )}

          {/* Scrollable Food Details Page */}
          <div className="flex-1 overflow-y-auto scrollbar-hide pb-3">

            {/* Header Image */}
            <div className="relative h-24 sm:h-26 w-full overflow-hidden">
              <div className="absolute inset-0 bg-black/10 z-10" />
              { }
              <img
                src="https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=400&h=300&q=80"
                alt="Chef Special Burger"
                className="h-full w-full object-cover"
              />

              {/* Back button */}
              <button type="button" className="absolute top-2 left-2 z-20 flex h-5.5 w-5.5 items-center justify-center rounded-full bg-white shadow-md text-[10px] text-zinc-800 hover:scale-105 transition">
                ←
              </button>

              {/* Prep time badge */}
              <div className="absolute bottom-2 left-2 z-20 bg-zinc-900/70 backdrop-blur-sm px-1.5 py-0.5 rounded-full text-[7.5px] text-white flex items-center gap-0.5 font-semibold font-sans">
                <span>⏱</span>
                <span>{menuData[langKey].prepTime}</span>
              </div>
            </div>

            {/* Details Container */}
            <div className="p-3 space-y-3" dir={isAr ? "rtl" : "ltr"}>

              {/* Title & Price */}
              <div className="space-y-0.5">
                <div className="flex items-center gap-1 flex-wrap">
                  <h2 className="text-[10.5px] font-bold text-zinc-950 leading-tight">{menuData[langKey].title}</h2>
                  <span className="bg-amber-400 text-zinc-950 font-bold text-[5.5px] px-0.5 rounded-sm">★</span>
                  <span className="bg-brand text-white font-bold text-[5.5px] px-0.5 rounded-sm uppercase tracking-wide">
                    {menuData[langKey].badgeNew}
                  </span>
                </div>
                <p className="text-[8px] text-zinc-500 leading-normal">
                  {menuData[langKey].description}
                </p>
                <p className="text-[8.5px] font-semibold text-brand pt-0.5 font-sans">
                  {menuData[langKey].priceLabel}
                </p>
              </div>

              {/* Dietary Info */}
              <div className="flex gap-0.5 flex-wrap">
                {["soybean", "egg", "onion"].map((d) => (
                  <span key={d} className="bg-zinc-100 text-zinc-550 text-[7px] px-1.5 py-0.5 rounded-md border border-zinc-200/30">
                    {menuData[langKey].diet[d]}
                  </span>
                ))}
              </div>

              {/* Remove ingredients */}
              <div className="space-y-0.5">
                <p className="text-[8px] font-bold text-zinc-900">
                  {menuData[langKey].removeTitle}
                </p>
                <div className="flex gap-1 flex-wrap">
                  {["tomato", "cheese", "pickle", "egg"].map((ing) => {
                    const isRemoved = removedIngredients.includes(ing);
                    return (
                      <button
                        key={ing}
                        type="button"
                        onClick={() => toggleIngredient(ing)}
                        className={cn(
                          "text-[7px] px-1.5 py-0.5 rounded-full border transition-all duration-200 relative overflow-hidden",
                          isRemoved
                            ? "border-red-200 bg-red-50 text-red-400 line-through opacity-70"
                            : "border-zinc-200 bg-zinc-50 text-zinc-655 hover:bg-zinc-100"
                        )}
                      >
                        {menuData[langKey].ingredients[ing]}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Sauce Choice */}
              <div className="space-y-1">
                <div className="flex justify-between items-center">
                  <p className="text-[8px] font-bold text-zinc-900">{menuData[langKey].sauceTitle}</p>
                  <span className="bg-zinc-100 text-zinc-550 text-[5.5px] font-bold px-1 py-0.5 rounded-sm">
                    {menuData[langKey].required}
                  </span>
                </div>

                <div className="space-y-1">
                  {/* BBQ */}
                  <div className="flex items-center justify-between border-b border-zinc-100 pb-1">
                    <div>
                      <p className="text-[7.5px] font-medium text-zinc-800">{menuData[langKey].sauces.bbq}</p>
                      <p className="text-[7.5px] text-brand font-sans">+$2.00</p>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => bbqCount > 0 && setBbqCount(bbqCount - 1)}
                        className="w-3.5 h-3.5 rounded-full border border-zinc-200 bg-zinc-50 text-[8px] flex items-center justify-center font-bold text-zinc-600 active:bg-zinc-200"
                      >
                        -
                      </button>
                      <span className="text-[8.5px] font-bold w-1.5 text-center font-sans">{bbqCount}</span>
                      <button
                        type="button"
                        onClick={() => bbqCount < 2 && setBbqCount(bbqCount + 1)}
                        className="w-3.5 h-3.5 rounded-full border border-zinc-200 bg-zinc-50 text-[8px] flex items-center justify-center font-bold text-zinc-600 active:bg-zinc-200"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  {/* Ranch */}
                  <div className="flex items-center justify-between pb-0.5">
                    <div>
                      <p className="text-[7.5px] font-medium text-zinc-800">{menuData[langKey].sauces.ranch}</p>
                      <p className="text-[7.5px] text-zinc-400 font-sans">+$0.00</p>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => ranchCount > 0 && setRanchCount(ranchCount - 1)}
                        className="w-3.5 h-3.5 rounded-full border border-zinc-200 bg-zinc-50 text-[8px] flex items-center justify-center font-bold text-zinc-600 active:bg-zinc-200"
                      >
                        -
                      </button>
                      <span className="text-[8.5px] font-bold w-1.5 text-center font-sans">{ranchCount}</span>
                      <button
                        type="button"
                        onClick={() => ranchCount < 2 && setRanchCount(ranchCount + 1)}
                        className="w-3.5 h-3.5 rounded-full border border-zinc-200 bg-zinc-50 text-[8px] flex items-center justify-center font-bold text-zinc-600 active:bg-zinc-200"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>
              </div>

            </div>

          </div>

          {/* Bottom Sticky Action Bar */}
          <div className="sticky bottom-0 bg-white/95 backdrop-blur-md border-t border-zinc-100 p-2 flex items-center justify-between gap-2 z-20">
            <div className="flex items-center gap-1 border border-zinc-200 rounded-lg p-0.5 bg-zinc-50">
              <button
                type="button"
                onClick={() => quantity > 1 && setQuantity(quantity - 1)}
                className="w-3.8 h-3.8 rounded bg-white text-[9px] flex items-center justify-center font-bold text-zinc-600 active:bg-zinc-100 border border-zinc-200/50"
              >
                -
              </button>
              <span className="text-[9px] font-bold w-3 text-center font-sans">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity(quantity + 1)}
                className="w-3.8 h-3.8 rounded bg-white text-[9px] flex items-center justify-center font-bold text-zinc-600 active:bg-zinc-100 border border-zinc-200/50"
              >
                +
              </button>
            </div>

            <button type="button" className="flex-1 bg-brand text-white font-bold rounded-xl text-[9.5px] py-1.5 px-2 flex justify-center items-center gap-1 shadow-md shadow-brand/10 hover:bg-brand/90 transition-all active:scale-95 font-sans font-bold">
              <span>{menuData[langKey].addToCart}</span>
              <span>(${totalPrice.toFixed(2)})</span>
            </button>
          </div>

        </div>
      </div>

      {/* Floating QR Code Badge (Middle-Right) */}
      <a
        href="https://tawlah.rest"
        target="_blank"
        rel="noopener noreferrer"
        onClick={(e) => {
          triggerScan();
        }}
        className="absolute -right-2 sm:-right-4 top-[35%] z-30 flex h-16 w-16 sm:h-18 sm:w-18 flex-col items-center justify-center rounded-[1.125rem] bg-white border border-brand/20 shadow-[0_12px_30px_rgba(220,37,33,0.08)] transition-all duration-300 hover:scale-105 hover:border-brand/45 hover:shadow-[0_16px_36px_rgba(220,37,33,0.14)] active:scale-95 cursor-pointer p-2.5 animate-[safrahLandingFloat_5s_ease-in-out_infinite]"
      >
        <div className="w-full flex-1 flex items-center justify-center overflow-hidden rounded-md">
          { }
          <img
            src="https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=https%3A%2F%2Ftawlah.rest&color=dc2521"
            alt="Tawlah Menu QR Code"
            className="h-full w-full object-contain"
          />
        </div>
        <span className="text-[7.5px] font-bold text-brand uppercase tracking-wider mt-1 block font-sans">
          {menuData[langKey].qrScanMe}
        </span>
      </a>

    </div>
  );
}

function StepVisual({ stepId, isAr, isActive }) {
  if (stepId === "1") {
    return (
      <div className={`rounded-lg border bg-white p-3 transition ${isActive ? "border-brand/35" : "border-black/5"}`}>
        <p className="text-[11px] text-ash">{isAr ? "إنشاء القائمة" : "Menu setup"}</p>
        <div className="mt-2 space-y-1.5">
          <div className="rounded border border-black/5 bg-mist/40 px-2 py-1 text-[10px] text-graphite">
            {isAr ? "برجر كلاسيك — 8,500 د.ع" : "Classic Burger — 8,500 IQD"}
          </div>
          <div className="rounded-lg border-2 border-dashed border-brand/25 bg-brand/5 px-2 py-1.5 text-center text-[10px] font-medium text-brand">
            {isAr ? "+ استيراد من صورة" : "+ Import from photo"}
          </div>
        </div>
      </div>
    );
  }

  if (stepId === "2") {
    return (
      <div className={`rounded-lg border bg-white p-3 transition ${isActive ? "border-brand/35" : "border-black/5"}`}>
        <p className="text-[11px] text-ash">{isAr ? "قالب وهوية" : "Template & branding"}</p>
        <div className="mt-2 grid grid-cols-2 gap-1.5">
          <div className="rounded-lg bg-brand/10 p-2 text-[10px] font-medium text-brand">{isAr ? "قهوة" : "Coffee"}</div>
          <div className="rounded-lg bg-mist/60 p-2 text-[10px] text-graphite">{isAr ? "شارع" : "Street"}</div>
        </div>
        <div className="mt-2 flex items-center gap-2 rounded border border-black/5 px-2 py-1 text-[10px] text-ash">
          <span className="h-4 w-4 rounded-full bg-brand/20" aria-hidden />
          {isAr ? "شعار + ألوان العلامة" : "Logo + brand colors"}
        </div>
      </div>
    );
  }

  return (
    <div className={`rounded-lg border bg-white p-3 transition ${isActive ? "border-brand/35" : "border-black/5"}`}>
      <p className="text-[11px] text-ash">{isAr ? "QR وطلبات" : "QR & orders"}</p>
      <div className="mt-2 flex items-center gap-3">
        <div className="grid h-14 w-14 grid-cols-4 gap-[2px] rounded border border-silver bg-white p-1">
          {Array.from({ length: 16 }).map((_, i) => (
            <span key={i} className={i % 3 === 0 ? "bg-ink" : "bg-mist"} />
          ))}
        </div>
        <div className="text-[10px] text-ash">
          <p className="font-medium text-graphite">tawlah.rest/menu</p>
          <p>{isAr ? "طلب #124 — جديد" : "Order #124 — new"}</p>
        </div>
      </div>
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

export function LandingPage({ initialSectionVisibility = null }) {
  const { locale, dir, isAr } = useI18n();
  const { partners, loading: partnersLoading } = useLandingPartners();
  const { partners: showcasePartners, loading: showcaseLoading } = useShowcasePartners();
  const { visibility: sectionVisibility, ready: sectionsReady, isVisible } =
    useLandingSections(initialSectionVisibility);
  const currencyLocale = locale === "ar" ? "ar" : "en";
  const year = new Date().getFullYear();
  const [activeStepId, setActiveStepId] = useState("1");
  const rootRef = useRef(null);
  const heroCopyRef = useRef(null);
  const heroImageRef = useRef(null);
  const L = (v) => (typeof v === "string" ? v : v?.[locale] ?? v?.en ?? "");
  const landingPricingPlans = useMemo(() => getPlanCatalog(), []);
  const sectionsVisibilityKey = useMemo(() => JSON.stringify(sectionVisibility), [sectionVisibility]);

  useLayoutEffect(() => {
    if (!sectionsReady) return;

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
  }, [sectionsReady, sectionsVisibilityKey]);

  if (!sectionsReady) {
    return (
      <div className="min-h-dvh bg-paper text-ink antialiased" dir={dir}>
        <LandingNav sectionVisibility={sectionVisibility} />
        <main className="relative">
          <div className="mx-auto max-w-6xl animate-pulse px-4 py-16 sm:px-6 lg:px-8">
            <div className="h-8 w-48 rounded-lg bg-mist/60" />
            <div className="mt-6 h-12 max-w-xl rounded-lg bg-mist/50" />
            <div className="mt-4 h-24 max-w-2xl rounded-lg bg-mist/40" />
          </div>
        </main>
        <LandingFooter year={year} />
      </div>
    );
  }

  return (
    <div ref={rootRef} className="min-h-dvh bg-paper text-ink antialiased" dir={dir}>
      <LandingNav sectionVisibility={sectionVisibility} />

      <main className="relative">
        {isVisible("hero") ? (
        <section id="hero" className="mx-auto grid max-w-6xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[0.95fr_1.05fr] lg:items-center lg:gap-16 lg:px-8 lg:min-h-[calc(100vh-5rem)]">
          <div ref={heroCopyRef}>
            <div
              className="inline-flex items-center gap-2 rounded-md border border-brand/25 bg-brand/8 px-3 py-1 text-xs font-medium text-brand shadow-sm"
              data-hero-item
            >
              <span className="h-2 w-2 shrink-0 rounded-full bg-brand" />
              {isAr ? "منصة المنيو الرقمي للمطاعم" : "Digital menu platform for restaurants"}
            </div>
            <h1 className="mt-5 font-display text-4xl font-semibold tracking-tight sm:text-5xl lg:text-6xl" data-hero-item>
              {isAr ? "منيو رقمي وطلبات منظمة — بدون فوضى الواتساب" : "A digital menu and clear orders — without WhatsApp chaos"}
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-8 text-ash" data-hero-item>
              {isAr
                ? "أنشئ قائمتك، شارك QR، واستقبل الطلبات في لوحة واحدة. حدّث الأسعار فوراً ووفّر وقت فريقك."
                : "Build your menu, share a QR, and take orders in one dashboard. Update prices instantly and save your team time."}
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-4" data-hero-item>
              <Link href="/auth/register" className={cn(landingCtaPrimary)} data-hover="button">
                {isAr ? "احجز الآن" : "Book now"}
              </Link>
              <a href={isVisible("features") ? "#features" : "#how-it-works"} className={cn(landingCtaSecondary)} data-hover="button">
                {isAr ? "استكشف الخدمات" : "Explore services"}
              </a>
            </div>
          </div>
          <div className="flex justify-center items-center">
            <div
              ref={heroImageRef}
              className="relative overflow-visible"
            >
              <HeroProductVisual isAr={isAr} />
            </div>
          </div>
        </section>
        ) : null}

        {isVisible("problem") ? (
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
                  <Link href="/auth/register" className={cn(landingCtaPrimaryOnDark, "!text-brand hover:!text-white font-bold")} data-hover="button">
                    {isAr ? "احجز الآن" : "Book now"}
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
        ) : null}

        {isVisible("before_after") ? (
        <div>
          <BeforeAfterSection />
        </div>
        ) : null}

        {isVisible("showcase") ? (
        <ShowcaseMenusSection partners={showcasePartners} loading={showcaseLoading} />
        ) : null}

        {isVisible("restaurants") ? (
        <RestaurantsSection partners={partners} loading={partnersLoading} />
        ) : null}

        {isVisible("how_it_works") ? (
        <section id="how-it-works" className="border-t border-black/5 bg-white">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8 lg:translate-y-1">
            <h2 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl" data-reveal>
              {isAr ? "ثلاث خطوات ويصير منيوك جاهز للطلبات" : "Three steps and your menu is ready for orders"}
            </h2>
            <div className="mt-8 grid gap-6" data-stagger="steps">
              {stepFlow.map((step, index) => (
                <article
                  key={step.id}
                  className={`group grid items-center gap-6 rounded-xl border p-5 transition md:grid-cols-[auto_1fr_220px] md:p-6 hover:bg-white ${activeStepId === step.id ? "border-brand/35 bg-white" : "border-black/5 bg-mist/40"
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
                  <StepVisual stepId={step.id} isAr={isAr} isActive={activeStepId === step.id} />
                </article>
              ))}
            </div>
          </div>
        </section>
        ) : null}

        {isVisible("features") ? (
        <section id="features" className="border-t border-brand/15 bg-gradient-to-b from-paper via-white to-paper">
          <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8" data-reveal>
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand">{isAr ? "الخدمات" : "Services"}</p>
              <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
                {isAr ? "ماذا تقدّم طاولة" : "What Tawlah offers"}
              </h2>
              <p className="mt-4 text-base leading-7 text-ash">
                {isAr
                  ? "نظام متكامل يجمع كل الأدوات التي يحتاجها المطعم في مكان واحد — من المنيو الرقمي حتى التحليلات والذكاء الاصطناعي."
                  : "An integrated system that brings every tool your restaurant needs into one place — from the digital menu to analytics and AI."}
              </p>
              <div className="mt-4 h-1 w-24 rounded-full bg-brand/80" aria-hidden />
            </div>
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3" data-stagger="feature-cards">
              {featureCards.map((card) => (
                <article
                  key={card.title.en}
                  className={cn(
                    "relative rounded-xl border p-6 transition hover:-translate-y-0.5 hover:shadow-card",
                    card.highlight
                      ? "border-brand/60 bg-[color:var(--brand-red)] text-white"
                      : card.badge
                        ? "border-brand/25 bg-white hover:border-brand/35"
                        : "border-black/10 bg-white hover:border-brand/30",
                  )}
                  data-stagger-item
                  data-hover="card"
                >
                  {card.badge ? (
                    <span className="absolute end-4 top-4 rounded-full bg-brand/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-brand">
                      {L(card.badge)}
                    </span>
                  ) : null}
                  <div
                    className={cn(
                      "mb-5 flex h-11 w-11 items-center justify-center rounded-lg text-sm font-semibold",
                      card.highlight ? "bg-white/15 text-white" : "bg-brand/10 text-brand",
                    )}
                  >
                    {card.icon}
                  </div>
                  <h3 className={cn("text-lg font-semibold", card.highlight ? "text-white" : "text-ink")}>{L(card.title)}</h3>
                  <p className={cn("mt-3 text-sm leading-7", card.highlight ? "text-white/90" : "text-ash")}>{L(card.body)}</p>
                </article>
              ))}
            </div>
            <div className="mt-10 flex justify-center">
              <Link href="/auth/register" className={cn(landingCtaPrimary)} data-hover="button">
                {isAr ? "احجز الآن" : "Book now"}
              </Link>
            </div>
          </div>
        </section>
        ) : null}

        {isVisible("smart_import") ? (
        <LandingProductDemo />
        ) : null}

        {isVisible("pricing") ? (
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
                  className={`rounded-xl border p-6 transition hover:-translate-y-0.5 hover:shadow-card ${plan.highlight ? "border-brand/70 bg-[color:var(--brand-red)] text-white" : "border-black/10 bg-white"
                    }`}
                  data-stagger-item
                  data-hover="card"
                >
                  <p className={`inline-flex rounded-md px-2.5 py-1 text-xs font-semibold uppercase tracking-[0.12em] ${plan.highlight ? "bg-white/15 text-white" : "bg-brand/10 text-brand"
                    }`}>
                    {L(plan.badge)}
                  </p>
                  <div className="mt-4 flex items-end gap-2">
                    <h3 className={`text-3xl font-semibold tracking-tight ${plan.highlight ? "text-white" : "text-ink"}`}>
                      {formatMenuCurrency(plan.priceIqd, "IQD", currencyLocale)}
                    </h3>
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
                    {isAr ? "احجز الآن" : "Book now"}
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
                      ? "أنشئ حسابك وابدأ بتحويل قائمتك إلى تجربة رقمية خلال دقائق."
                      : "Create your account and turn your menu into a digital experience in minutes."}
                  </p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <Link href="/auth/register" className={cn(landingCtaPrimarySm)} data-hover="button">
                    {isAr ? "إنشاء حساب" : "Create account"}
                  </Link>
                  <Link href="/pricing" className={cn(landingCtaSecondary)} data-hover="button">
                    {isAr ? "تفاصيل الاشتراكات" : "Subscription details"}
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
        ) : null}

        {isVisible("final_cta") ? (
        <section className="border-t border-black/5 bg-gradient-to-b from-white to-paper">
          <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8" data-reveal>
            <div className="rounded-2xl border border-black/5 bg-white px-6 py-14 text-center shadow-[0_30px_80px_rgba(0,0,0,0.06)] sm:px-10">
              <h2 className="text-3xl font-semibold tracking-tight text-ink">
                {isAr ? "جاهز تطلع منيو مطعمك أونلاين؟" : "Ready to put your restaurant menu online?"}
              </h2>
              <p className="mx-auto mt-3 max-w-2xl text-ash">
                {isAr
                  ? "احجز حسابك الآن وابدأ باستقبال الطلبات عبر QR خلال دقائق."
                  : "Book your account now and start taking QR orders in minutes."}
              </p>
              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                <Link href="/auth/register" className={cn(landingCtaPrimaryLg)} data-hover="button">
                  {isAr ? "احجز الآن" : "Book now"}
                </Link>
                <a href="#how-it-works" className={cn(landingCtaSecondaryMuted)} data-hover="button">
                  {isAr ? "كيف تعمل" : "How it works"}
                </a>
              </div>
              <p className="mt-4 text-sm text-ash">{isAr ? "اشتراك سنوي — بدون إعداد معقد." : "Annual subscription — no complicated setup."}</p>
            </div>
          </div>
        </section>
        ) : null}
      </main>

      <LandingFooter year={year} />
      {isVisible("whatsapp") ? <LandingWhatsAppButton /> : null}
    </div>
  );
}
