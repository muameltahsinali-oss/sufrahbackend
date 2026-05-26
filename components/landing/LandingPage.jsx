"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { gsap, registerLandingGsap } from "../../lib/landing/gsapClient";
import { isAuthenticated } from "../../lib/auth";
import { BeforeAfterSection } from "./BeforeAfterSection";
import { LandingFooter } from "./LandingFooter";
import { LanguageToggle } from "../ui/LanguageToggle";
import { BrandLogo } from "../ui/BrandLogo";
import { LandingNav } from "./LandingNav";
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

const statusCycle = [
  { en: "Preparing", ar: "قيد التحضير" },
  { en: "Ready", ar: "جاهز" },
  { en: "Out for table", ar: "في طريقه للطاولة" },
];
const demoFlowSteps = [
  { id: 0, en: "Create menu", ar: "إنشاء القائمة" },
  { id: 1, en: "Generate QR", ar: "إنشاء QR" },
  { id: 2, en: "Customer interaction", ar: "تفاعل الزبون" },
  { id: 3, en: "Order received", ar: "استلام الطلب" },
  { id: 4, en: "Dashboard updates", ar: "تحديثات اللوحة" },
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
    <div className="relative overflow-visible py-8 px-2 w-full max-w-[420px] mx-auto select-none">
      {/* Custom Keyframe Styles */}
      <style dangerouslySetInnerHTML={{ __html: `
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
        className="absolute -left-4 sm:-left-8 top-[2%] z-10 w-[170px] sm:w-[190px] rounded-2xl border border-black/5 bg-white/95 p-4 shadow-card text-zinc-900 animate-[safrahLandingFloat_6s_ease-in-out_infinite_reverse]"
        dir={isAr ? "rtl" : "ltr"}
      >
        <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
          {menuData[langKey].tipTitle}
        </p>
        <div className="mt-3 grid grid-cols-3 gap-1.5">
          {[5, 10, 20].map((pct) => (
            <button
              key={pct}
              type="button"
              onClick={() => {
                setTipPercent(pct);
                setCustomTip("");
              }}
              className={cn(
                "flex flex-col items-center justify-center rounded-lg border py-1.5 transition-all duration-200",
                tipPercent === pct
                  ? "border-brand bg-brand/8 text-brand font-semibold shadow-sm scale-105"
                  : "border-black/5 bg-zinc-50 text-zinc-650 hover:bg-zinc-100"
              )}
            >
              <span className="text-xs">%{pct}</span>
              <span className="text-[8px] opacity-75">${(25 * pct / 100).toFixed(2)}</span>
            </button>
          ))}
        </div>
        
        <div className="mt-3">
          <div className="relative rounded-lg border border-black/5 bg-zinc-50 px-2.5 py-1.5 focus-within:border-brand/40 focus-within:bg-white transition-all">
            <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-zinc-400 font-sans">$</span>
            <input
              type="number"
              placeholder={menuData[langKey].customAmount}
              value={customTip}
              onChange={(e) => {
                setTipPercent(null);
                setCustomTip(e.target.value);
              }}
              className="w-full bg-transparent pl-3 text-right text-xs text-zinc-805 outline-none placeholder:text-zinc-400"
            />
          </div>
        </div>
      </div>

      {/* Floating Card 2: Select Payment Method (Bottom-Left) */}
      <div 
        className="absolute -left-6 sm:-left-10 bottom-[2%] z-10 w-[170px] sm:w-[190px] rounded-2xl border border-black/5 bg-white/95 p-4 shadow-card text-zinc-900 animate-[safrahLandingFloat_8s_ease-in-out_infinite]"
        dir={isAr ? "rtl" : "ltr"}
      >
        <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
          {menuData[langKey].paymentTitle}
        </p>
        <div className="mt-3 space-y-1.5">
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
                "flex w-full items-center gap-2 rounded-xl border px-2.5 py-1.5 text-left text-xs transition-all duration-200",
                paymentMethod === pm.id
                  ? "border-brand bg-brand/5 text-brand font-semibold shadow-sm"
                  : "border-black/5 bg-zinc-50 text-zinc-650 hover:bg-zinc-100"
              )}
            >
              <span className="text-sm">{pm.icon}</span>
              <span className="flex-1 text-[10px] truncate text-start ml-1">{menuData[langKey].payments[pm.id]}</span>
              {paymentMethod === pm.id && <span className="h-1.5 w-1.5 rounded-full bg-brand" />}
            </button>
          ))}
        </div>
      </div>

      {/* Center Phone Container */}
      <div className="relative mx-auto z-20 w-full max-w-[250px] sm:max-w-[265px] aspect-[9/18.5] rounded-[2.5rem] border-[5px] border-zinc-900 bg-zinc-950 p-[0.35rem] shadow-[0_20px_50px_rgba(17,19,21,0.15)] select-none">
        
        {/* Screen */}
        <div className="relative h-full w-full overflow-hidden rounded-[2.15rem] bg-white text-zinc-900 flex flex-col">
          
          {/* Notch */}
          <div className="absolute top-2 left-1/2 -translate-y-1/2 w-20 h-3.5 bg-zinc-950 rounded-full z-30 flex items-center justify-center">
            <div className="w-1 h-1 rounded-full bg-zinc-800 ml-3" />
          </div>
          
          {/* Scan Laser effect */}
          {isScanning && (
            <div className="absolute left-0 w-full h-[3px] bg-brand shadow-[0_0_12px_#dc2521] z-50 animate-scan pointer-events-none" />
          )}

          {/* Scan success message */}
          {showScanSuccess && (
            <div className="absolute top-8 inset-x-3 bg-emerald-500 text-white text-[9px] py-1.5 px-2 rounded-lg text-center font-bold shadow-lg z-50 animate-bounce flex items-center justify-center gap-1">
              <span>✓</span>
              <span>{isAr ? "تم مسح القائمة بنجاح!" : "Menu scanned successfully!"}</span>
            </div>
          )}

          {/* Scrollable Food Details Page */}
          <div className="flex-1 overflow-y-auto scrollbar-hide pb-4">
            
            {/* Header Image */}
            <div className="relative h-32 w-full overflow-hidden">
              <div className="absolute inset-0 bg-black/10 z-10" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img 
                src="https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=400&h=300&q=80" 
                alt="Chef Special Burger"
                className="h-full w-full object-cover"
              />
              
              {/* Back button */}
              <button type="button" className="absolute top-3 left-3 z-20 flex h-6 w-6 items-center justify-center rounded-full bg-white shadow-md text-xs text-zinc-800 hover:scale-105 transition">
                ←
              </button>
              
              {/* Prep time badge */}
              <div className="absolute bottom-2.5 left-3 z-20 bg-zinc-900/70 backdrop-blur-sm px-2 py-0.5 rounded-full text-[8px] text-white flex items-center gap-1 font-semibold font-sans">
                <span>⏱</span>
                <span>{menuData[langKey].prepTime}</span>
              </div>
            </div>

            {/* Details Container */}
            <div className="p-3.5 space-y-3.5" dir={isAr ? "rtl" : "ltr"}>
              
              {/* Title & Price */}
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <h2 className="text-[12px] font-bold text-zinc-950 leading-tight">{menuData[langKey].title}</h2>
                  <span className="bg-amber-400 text-zinc-950 font-bold text-[6px] px-1 rounded-sm">★</span>
                  <span className="bg-brand text-white font-bold text-[6px] px-1 rounded-sm uppercase tracking-wide">
                    {menuData[langKey].badgeNew}
                  </span>
                </div>
                <p className="text-[9px] text-zinc-500 leading-relaxed">
                  {menuData[langKey].description}
                </p>
                <p className="text-[9px] font-semibold text-brand pt-0.5 font-sans">
                  {menuData[langKey].priceLabel}
                </p>
              </div>

              {/* Dietary Info */}
              <div className="flex gap-1 flex-wrap">
                {["soybean", "egg", "onion"].map((d) => (
                  <span key={d} className="bg-zinc-100 text-zinc-500 text-[8px] px-1.5 py-0.5 rounded-md border border-zinc-200/30">
                    {menuData[langKey].diet[d]}
                  </span>
                ))}
              </div>

              {/* Remove ingredients */}
              <div className="space-y-1">
                <p className="text-[9px] font-bold text-zinc-900">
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
                          "text-[8px] px-2 py-0.5 rounded-full border transition-all duration-200 relative overflow-hidden",
                          isRemoved
                            ? "border-red-205 bg-red-50 text-red-400 line-through opacity-70"
                            : "border-zinc-250 bg-zinc-50 text-zinc-655 hover:bg-zinc-100"
                        )}
                      >
                        {menuData[langKey].ingredients[ing]}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Sauce Choice */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <p className="text-[9px] font-bold text-zinc-900">{menuData[langKey].sauceTitle}</p>
                  <span className="bg-zinc-100 text-zinc-500 text-[6px] font-bold px-1 py-0.5 rounded-sm">
                    {menuData[langKey].required}
                  </span>
                </div>
                
                <div className="space-y-1.5">
                  {/* BBQ */}
                  <div className="flex items-center justify-between border-b border-zinc-100 pb-1.5">
                    <div>
                      <p className="text-[8px] font-medium text-zinc-800">{menuData[langKey].sauces.bbq}</p>
                      <p className="text-[8px] text-brand font-sans">+$2.00</p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button 
                        type="button"
                        onClick={() => bbqCount > 0 && setBbqCount(bbqCount - 1)}
                        className="w-4 h-4 rounded-full border border-zinc-200 bg-zinc-50 text-[9px] flex items-center justify-center font-bold text-zinc-600 active:bg-zinc-250"
                      >
                        -
                      </button>
                      <span className="text-[9px] font-bold w-2 text-center font-sans">{bbqCount}</span>
                      <button 
                        type="button"
                        onClick={() => bbqCount < 2 && setBbqCount(bbqCount + 1)}
                        className="w-4 h-4 rounded-full border border-zinc-200 bg-zinc-50 text-[9px] flex items-center justify-center font-bold text-zinc-600 active:bg-zinc-250"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  {/* Ranch */}
                  <div className="flex items-center justify-between pb-0.5">
                    <div>
                      <p className="text-[8px] font-medium text-zinc-800">{menuData[langKey].sauces.ranch}</p>
                      <p className="text-[8px] text-zinc-400 font-sans">+$0.00</p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button 
                        type="button"
                        onClick={() => ranchCount > 0 && setRanchCount(ranchCount - 1)}
                        className="w-4 h-4 rounded-full border border-zinc-200 bg-zinc-50 text-[9px] flex items-center justify-center font-bold text-zinc-600 active:bg-zinc-250"
                      >
                        -
                      </button>
                      <span className="text-[9px] font-bold w-2 text-center font-sans">{ranchCount}</span>
                      <button 
                        type="button"
                        onClick={() => ranchCount < 2 && setRanchCount(ranchCount + 1)}
                        className="w-4 h-4 rounded-full border border-zinc-200 bg-zinc-50 text-[9px] flex items-center justify-center font-bold text-zinc-600 active:bg-zinc-250"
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
          <div className="sticky bottom-0 bg-white/95 backdrop-blur-md border-t border-zinc-100 p-2.5 flex items-center justify-between gap-2.5 z-20">
            <div className="flex items-center gap-1 border border-zinc-200 rounded-lg p-0.5 bg-zinc-50">
              <button 
                type="button"
                onClick={() => quantity > 1 && setQuantity(quantity - 1)}
                className="w-4.5 h-4.5 rounded bg-white text-[10px] flex items-center justify-center font-bold text-zinc-600 active:bg-zinc-100 border border-zinc-200/50"
              >
                -
              </button>
              <span className="text-[10px] font-bold w-3.5 text-center font-sans">{quantity}</span>
              <button 
                type="button"
                onClick={() => setQuantity(quantity + 1)}
                className="w-4.5 h-4.5 rounded bg-white text-[10px] flex items-center justify-center font-bold text-zinc-600 active:bg-zinc-100 border border-zinc-200/50"
              >
                +
              </button>
            </div>
            
            <button type="button" className="flex-1 bg-brand text-white font-bold rounded-xl text-[9px] sm:text-[10px] py-1.5 px-2 flex justify-center items-center gap-1 shadow-md shadow-brand/10 hover:bg-brand/90 transition-all active:scale-95 font-sans font-bold">
              <span>{menuData[langKey].addToCart}</span>
              <span>(${totalPrice.toFixed(2)})</span>
            </button>
          </div>

        </div>
      </div>

      {/* Floating QR Code Badge (Middle-Right) */}
      <div 
        onClick={triggerScan}
        className="absolute -right-1 sm:-right-4 top-[35%] z-30 flex h-18 w-18 sm:h-22 sm:w-22 flex-col items-center justify-center rounded-full bg-brand/8 border border-brand/20 shadow-xl backdrop-blur-md transition-all duration-300 hover:scale-110 hover:bg-brand/12 active:scale-95 cursor-pointer animate-[safrahLandingFloat_5s_ease-in-out_infinite]"
      >
        <div className="text-brand">
          <svg className="h-9 w-9 sm:h-11 sm:w-11" fill="currentColor" viewBox="0 0 24 24">
            <path d="M3 3h6v6H3V3zm2 2v2h2V5H5zm8-2h6v6h-6V3zm2 2v2h2V5h-2zM3 13h6v6H3v-6zm2 2v2h2v-2H5zm13-2h3v3h-3v-3zm0 5h3v3h-3v-3zM13 13h3v3h-3v-3zm0 5h3v3h-3v-3zm3-2h3v1h-3v-1zm-3-2h1v1h-1v-1zm5 0h1v1h-1v-1zm-2 2h1v1h-1v-1zM3 21h3v-1H3v1zm1-1V9H0V7h2V5h2V3h2v2h2v2h1v2h2v1h-2v1h-1v1H8v2H6v1h2v1H6v1H4zm14-11V6h-1V5h-1V4h-1V3h-1V2h3v1h1v1h1v1h1v1h1v1h-3zm-2 15v-1h-2v-1h-1v-1h-1v1h-1v1h-1v1h1v1h1v1h1v-1h1v-1h2z" />
          </svg>
        </div>
        <span className="text-[7px] font-bold text-brand uppercase tracking-wider mt-0.5">
          {menuData[langKey].qrScanMe}
        </span>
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
  const currencyLocale = locale === "ar" ? "ar" : "en";
  const year = new Date().getFullYear();
  const [loggedIn, setLoggedIn] = useState(false);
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
  const landingPricingPlans = useMemo(() => getPlanCatalog(), []);
  const activePreview = previewTabs.find((tab) => tab.id === activeTab) ?? previewTabs[0];
  const liveStatus = L(statusCycle[statusIndex % statusCycle.length]);

  useEffect(() => {
    const syncAuth = () => setLoggedIn(isAuthenticated());
    syncAuth();
    window.addEventListener("storage", syncAuth);
    return () => window.removeEventListener("storage", syncAuth);
  }, []);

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
      <LandingNav />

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
              <a href="#how-it-works" className={cn(landingCtaSecondary)} data-hover="button">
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
              className="relative overflow-visible"
            >
              <HeroProductVisual isAr={isAr} />
            </div>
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
                  <Link href="/auth/register" className={cn(landingCtaPrimaryOnDark, "!text-brand hover:!text-white font-bold")} data-hover="button">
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
              <a href="#how-it-works" className={cn(landingCtaSecondaryMuted)} data-hover="button">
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
