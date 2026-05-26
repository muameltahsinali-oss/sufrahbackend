"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { gsap, registerLandingGsap } from "../../lib/landing/gsapClient";
import { useI18n } from "../../lib/i18n/useI18n";
import { cn } from "../ui/cn";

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

/**
 * Cinematic split hero: left = interactive phone mockup, right = copy (layout locked LTR; text dir follows locale).
 * GSAP: phone enters from left + settle; title/sub/CTA stagger; ambient layers drift slowly.
 */
export function HeroSection({ className }) {
  const { t, dir, isAr } = useI18n();
  const zoneRef = useRef(null);
  const auroraRef = useRef(null);
  const driftARef = useRef(null);
  const driftBRef = useRef(null);
  const phoneRef = useRef(null);
  const badgeRef = useRef(null);
  const titleRef = useRef(null);
  const subRef = useRef(null);
  const ctaRef = useRef(null);

  // Mockup interactive states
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

  useLayoutEffect(() => {
    registerLandingGsap();
    const root = zoneRef.current;
    if (!root) return;

    const reduced = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const ctx = gsap.context(() => {
      if (reduced) {
        [phoneRef, badgeRef, titleRef, subRef, ctaRef].forEach((r) => {
          if (r?.current) gsap.set(r.current, { clearProps: "all", opacity: 1, x: 0, y: 0, scale: 1, rotation: 0 });
        });
        return;
      }

      const phone = phoneRef.current;
      const badge = badgeRef.current;
      const title = titleRef.current;
      const sub = subRef.current;
      const cta = ctaRef.current;

      if (phone) {
        gsap.set(phone, { opacity: 0, x: -72, scale: 0.94 });
      }
      if (badge) gsap.set(badge, { opacity: 0, y: 16 });
      if (title) gsap.set(title, { opacity: 0, y: 44 });
      if (sub) gsap.set(sub, { opacity: 0, y: 28 });
      if (cta) gsap.set(cta, { opacity: 0, y: 20 });

      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

      tl.to(phone, {
        opacity: 1,
        x: 0,
        scale: 1,
        duration: 1.15,
        ease: "power3.out",
      });

      tl.to(
        badge,
        { opacity: 1, y: 0, duration: 0.55, ease: "power2.out" },
        0.2,
      );

      tl.to(title, { opacity: 1, y: 0, duration: 0.95 }, 0.38);
      tl.to(sub, { opacity: 1, y: 0, duration: 0.78, ease: "power2.out" }, 0.52);
      tl.to(cta, { opacity: 1, y: 0, duration: 0.65, ease: "power2.out" }, 0.72);

      const aurora = auroraRef.current;
      if (aurora) {
        gsap.fromTo(
          aurora,
          { y: 0 },
          {
            y: -32,
            ease: "none",
            scrollTrigger: {
              trigger: root,
              start: "top top",
              end: "bottom top",
              scrub: 1.1,
            },
          },
        );
      }

      const da = driftARef.current;
      const db = driftBRef.current;
      if (da) {
        gsap.to(da, {
          x: 22,
          y: -16,
          duration: 10.5,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
      }
      if (db) {
        gsap.to(db, {
          x: -18,
          y: 20,
          duration: 13,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
      }
    }, root);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    const el = zoneRef.current;
    if (!el) return;
    const onMove = (e) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      el.style.setProperty("--mx", `${x * 18}px`);
      el.style.setProperty("--my", `${y * 13}px`);
    };
    const onLeave = () => {
      el.style.setProperty("--mx", "0px");
      el.style.setProperty("--my", "0px");
    };
    el.addEventListener("mousemove", onMove);
    el.addEventListener("mouseleave", onLeave);
    return () => {
      el.removeEventListener("mousemove", onMove);
      el.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  return (
    <section
      ref={zoneRef}
      className={cn(
        "safrah-hero-cinematic relative isolate overflow-hidden px-4 pb-28 pt-20 sm:px-6 sm:pb-36 sm:pt-24 lg:px-8 lg:pb-40 lg:pt-28",
        className,
      )}
      dir="ltr"
    >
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

      {/* Background stack */}
      <div
        ref={auroraRef}
        className="safrah-landing-aurora pointer-events-none absolute inset-0 opacity-[0.82] motion-reduce:transform-none"
        aria-hidden
      />
      <div
        ref={driftARef}
        className="pointer-events-none absolute -left-40 top-[-10%] h-[min(460px,60vw)] w-[min(460px,60vw)] rounded-full bg-violet-500/18 blur-3xl"
        aria-hidden
      />
      <div
        ref={driftBRef}
        className="pointer-events-none absolute -right-32 top-[20%] h-[min(400px,52vw)] w-[min(400px,52vw)] rounded-full bg-cyan-400/14 blur-3xl"
        aria-hidden
      />
      <div
        className="safrah-landing-blob pointer-events-none absolute -left-28 top-4 h-[min(420px,55vw)] w-[min(420px,55vw)] rounded-full bg-violet-400/16 blur-3xl"
        style={{ transform: "translate(var(--mx, 0px), var(--my, 0px))" }}
        aria-hidden
      />
      <div
        className="safrah-landing-blob pointer-events-none absolute -right-20 top-32 h-[min(380px,50vw)] w-[min(380px,50vw)] rounded-full bg-fuchsia-500/12 blur-3xl"
        style={{ transform: "translate(calc(var(--mx, 0px) * -0.5), calc(var(--my, 0px) * -0.42))" }}
        aria-hidden
      />
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_75%_50%_at_30%_-10%,rgba(180,160,255,0.14),transparent_55%)]"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_50%_40%_at_85%_60%,rgba(34,211,238,0.08),transparent_60%)]"
        aria-hidden
      />

      <div className="safrah-hero-bottom-fade pointer-events-none" aria-hidden />

      <div className="relative mx-auto grid max-w-6xl items-center gap-14 lg:grid-cols-2 lg:gap-x-16 lg:gap-y-12 xl:gap-x-20">
        
        {/* LEFT — device & interactive mockup */}
        <div className="order-1 flex justify-center lg:justify-start relative overflow-visible py-8 px-4 w-full max-w-[450px] mx-auto lg:mx-0">
          
          {/* Floating Card 1: Support with tip (Top-Left) */}
          <div 
            className="absolute -left-4 sm:-left-8 top-[4%] z-10 w-[180px] sm:w-[200px] rounded-2xl border border-white/10 bg-zinc-900/60 backdrop-blur-xl p-4 shadow-xl text-white select-none animate-[safrahLandingFloat_6s_ease-in-out_infinite_reverse]"
            dir={dir}
          >
            <p className="text-[10px] font-bold text-white/50 uppercase tracking-wider">
              {menuData[langKey].tipTitle}
            </p>
            <div className="mt-3 grid grid-cols-3 gap-1.5">
              {[5, 10, 20].map((pct) => (
                <button
                  key={pct}
                  onClick={() => {
                    setTipPercent(pct);
                    setCustomTip("");
                  }}
                  className={cn(
                    "flex flex-col items-center justify-center rounded-lg border py-1.5 transition-all duration-200",
                    tipPercent === pct
                      ? "border-brand bg-brand text-white font-semibold shadow-md shadow-brand/20 scale-105"
                      : "border-white/5 bg-white/5 text-white/70 hover:bg-white/10 hover:text-white"
                  )}
                >
                  <span className="text-xs">%{pct}</span>
                  <span className="text-[9px] opacity-75">${(25 * pct / 100).toFixed(2)}</span>
                </button>
              ))}
            </div>
            
            <div className="mt-3">
              <div className="relative rounded-lg border border-white/5 bg-white/5 px-2.5 py-1.5 focus-within:border-brand/40">
                <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-white/40">$</span>
                <input
                  type="number"
                  placeholder={menuData[langKey].customAmount}
                  value={customTip}
                  onChange={(e) => {
                    setTipPercent(null);
                    setCustomTip(e.target.value);
                  }}
                  className="w-full bg-transparent pl-3 text-right text-xs text-white outline-none placeholder:text-white/30"
                />
              </div>
            </div>
          </div>

          {/* Floating Card 2: Select Payment Method (Bottom-Left) */}
          <div 
            className="absolute -left-6 sm:-left-10 bottom-[6%] z-10 w-[180px] sm:w-[200px] rounded-2xl border border-white/10 bg-zinc-900/60 backdrop-blur-xl p-4 shadow-xl text-white select-none animate-[safrahLandingFloat_8s_ease-in-out_infinite]"
            dir={dir}
          >
            <p className="text-[10px] font-bold text-white/50 uppercase tracking-wider">
              {menuData[langKey].paymentTitle}
            </p>
            <div className="mt-3 space-y-2">
              {[
                { id: "online", icon: "🌐" },
                { id: "cash", icon: "💵" },
                { id: "card", icon: "💳" }
              ].map((pm) => (
                <button
                  key={pm.id}
                  onClick={() => setPaymentMethod(pm.id)}
                  className={cn(
                    "flex w-full items-center gap-2.5 rounded-xl border px-3 py-2 text-left text-xs transition-all duration-200",
                    paymentMethod === pm.id
                      ? "border-brand bg-brand/10 text-white font-semibold shadow-md shadow-brand/10"
                      : "border-white/5 bg-white/5 text-white/70 hover:bg-white/10 hover:text-white"
                  )}
                  dir={dir}
                >
                  <span className="text-sm">{pm.icon}</span>
                  <span className="flex-1 text-xs truncate text-left">{menuData[langKey].payments[pm.id]}</span>
                  {paymentMethod === pm.id && <span className="h-1.5 w-1.5 rounded-full bg-brand" />}
                </button>
              ))}
            </div>
          </div>

          {/* Center Phone Container */}
          <div ref={phoneRef} className="relative z-20 w-full max-w-[270px] sm:max-w-[290px] aspect-[9/18.5] rounded-[2.5rem] border-[5px] border-zinc-800 bg-zinc-950 p-[0.35rem] shadow-[0_30px_70px_-20px_rgba(0,0,0,0.8)] will-change-transform select-none">
            
            {/* Screen */}
            <div className="relative h-full w-full overflow-hidden rounded-[2.15rem] bg-white text-zinc-900 flex flex-col">
              
              {/* Notch */}
              <div className="absolute top-2 left-1/2 -translate-y-1/2 w-24 h-4 bg-zinc-950 rounded-full z-30 flex items-center justify-center">
                <div className="w-1.5 h-1.5 rounded-full bg-zinc-800 ml-4" />
              </div>
              
              {/* Scan Laser effect */}
              {isScanning && (
                <div className="absolute left-0 w-full h-[3px] bg-brand shadow-[0_0_12px_#dc2521] z-50 animate-scan pointer-events-none" />
              )}

              {/* Scan success message */}
              {showScanSuccess && (
                <div className="absolute top-10 inset-x-4 bg-emerald-500 text-white text-[10px] py-1.5 px-3 rounded-lg text-center font-bold shadow-lg z-50 animate-bounce flex items-center justify-center gap-1">
                  <span>✓</span>
                  <span>{langKey === "ar" ? "تم مسح القائمة بنجاح!" : "Menu scanned successfully!"}</span>
                </div>
              )}

              {/* Scrollable Food Details Page */}
              <div className="flex-1 overflow-y-auto scrollbar-hide pb-4">
                
                {/* Header Image */}
                <div className="relative h-36 w-full overflow-hidden">
                  <div className="absolute inset-0 bg-black/10 z-10" />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img 
                    src="https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=400&h=300&q=80" 
                    alt="Chef Special Burger"
                    className="h-full w-full object-cover"
                  />
                  
                  {/* Back button */}
                  <button className="absolute top-3 left-3 z-20 flex h-7 w-7 items-center justify-center rounded-full bg-white shadow-md text-xs text-zinc-800 hover:scale-105 transition">
                    ←
                  </button>
                  
                  {/* Prep time badge */}
                  <div className="absolute bottom-3 left-3 z-20 bg-zinc-900/70 backdrop-blur-sm px-2 py-0.5 rounded-full text-[9px] text-white flex items-center gap-1 font-semibold font-sans">
                    <span>⏱</span>
                    <span>{menuData[langKey].prepTime}</span>
                  </div>
                </div>

                {/* Details Container */}
                <div className="p-4 space-y-4" dir={dir}>
                  
                  {/* Title & Price */}
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <h2 className="text-sm font-bold text-zinc-950">{menuData[langKey].title}</h2>
                      <span className="bg-amber-400 text-zinc-950 font-bold text-[7px] px-1 rounded-sm">★</span>
                      <span className="bg-brand text-white font-bold text-[7px] px-1 rounded-sm uppercase tracking-wide">
                        {menuData[langKey].badgeNew}
                      </span>
                    </div>
                    <p className="text-[10px] text-zinc-500 leading-relaxed">
                      {menuData[langKey].description}
                    </p>
                    <p className="text-[10px] font-semibold text-brand pt-0.5">
                      {menuData[langKey].priceLabel}
                    </p>
                  </div>

                  {/* Dietary Info */}
                  <div className="flex gap-1.5 flex-wrap pt-0.5">
                    {["soybean", "egg", "onion"].map((d) => (
                      <span key={d} className="bg-zinc-100 text-zinc-600 text-[8px] px-2 py-0.5 rounded-md border border-zinc-200/50">
                        {menuData[langKey].diet[d]}
                      </span>
                    ))}
                  </div>

                  {/* Remove ingredients */}
                  <div className="space-y-1.5 pt-1">
                    <p className="text-[10px] font-bold text-zinc-900">
                      {menuData[langKey].removeTitle}
                    </p>
                    <div className="flex gap-1.5 flex-wrap">
                      {["tomato", "cheese", "pickle", "egg"].map((ing) => {
                        const isRemoved = removedIngredients.includes(ing);
                        return (
                          <button
                            key={ing}
                            onClick={() => toggleIngredient(ing)}
                            className={cn(
                              "text-[9px] px-2.5 py-1 rounded-full border transition-all duration-200 relative overflow-hidden",
                              isRemoved
                                ? "border-red-200 bg-red-50 text-red-400 line-through opacity-70"
                                : "border-zinc-200 bg-zinc-50 text-zinc-700 hover:bg-zinc-100"
                            )}
                          >
                            {menuData[langKey].ingredients[ing]}
                            {isRemoved && (
                              <span className="absolute inset-0 flex items-center justify-center text-red-500/20 font-bold select-none pointer-events-none">
                                ✕
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Sauce Choice */}
                  <div className="space-y-2 pt-1">
                    <div className="flex justify-between items-center">
                      <p className="text-[10px] font-bold text-zinc-900">{menuData[langKey].sauceTitle}</p>
                      <span className="bg-zinc-100 text-zinc-500 text-[7px] font-bold px-1.5 py-0.5 rounded-sm">
                        {menuData[langKey].required}
                      </span>
                    </div>
                    
                    <div className="space-y-2">
                      {/* BBQ */}
                      <div className="flex items-center justify-between border-b border-zinc-100 pb-2">
                        <div>
                          <p className="text-[9px] font-medium text-zinc-850">{menuData[langKey].sauces.bbq}</p>
                          <p className="text-[8px] text-brand">+$2.00</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button 
                            onClick={() => bbqCount > 0 && setBbqCount(bbqCount - 1)}
                            className="w-5 h-5 rounded-full border border-zinc-200 bg-zinc-50 text-[10px] flex items-center justify-center font-bold text-zinc-600 active:bg-zinc-200"
                          >
                            -
                          </button>
                          <span className="text-[10px] font-bold w-3 text-center tabular-nums">{bbqCount}</span>
                          <button 
                            onClick={() => bbqCount < 2 && setBbqCount(bbqCount + 1)}
                            className="w-5 h-5 rounded-full border border-zinc-200 bg-zinc-50 text-[10px] flex items-center justify-center font-bold text-zinc-600 active:bg-zinc-200"
                          >
                            +
                          </button>
                        </div>
                      </div>

                      {/* Ranch */}
                      <div className="flex items-center justify-between pb-1">
                        <div>
                          <p className="text-[9px] font-medium text-zinc-850">{menuData[langKey].sauces.ranch}</p>
                          <p className="text-[8px] text-zinc-400">+$0.00</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button 
                            onClick={() => ranchCount > 0 && setRanchCount(ranchCount - 1)}
                            className="w-5 h-5 rounded-full border border-zinc-200 bg-zinc-50 text-[10px] flex items-center justify-center font-bold text-zinc-600 active:bg-zinc-200"
                          >
                            -
                          </button>
                          <span className="text-[10px] font-bold w-3 text-center tabular-nums">{ranchCount}</span>
                          <button 
                            onClick={() => ranchCount < 2 && setRanchCount(ranchCount + 1)}
                            className="w-5 h-5 rounded-full border border-zinc-200 bg-zinc-50 text-[10px] flex items-center justify-center font-bold text-zinc-600 active:bg-zinc-200"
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
              <div className="sticky bottom-0 bg-white/95 backdrop-blur-md border-t border-zinc-100 p-3 flex items-center justify-between gap-3 z-20">
                <div className="flex items-center gap-1.5 border border-zinc-200 rounded-lg p-0.5 bg-zinc-50">
                  <button 
                    onClick={() => quantity > 1 && setQuantity(quantity - 1)}
                    className="w-5 h-5 rounded bg-white text-xs flex items-center justify-center font-bold text-zinc-600 active:bg-zinc-100 border border-zinc-200/50"
                  >
                    -
                  </button>
                  <span className="text-xs font-bold w-4 text-center tabular-nums">{quantity}</span>
                  <button 
                    onClick={() => setQuantity(quantity + 1)}
                    className="w-5 h-5 rounded bg-white text-xs flex items-center justify-center font-bold text-zinc-600 active:bg-zinc-100 border border-zinc-200/50"
                  >
                    +
                  </button>
                </div>
                
                <button className="flex-1 bg-brand text-white font-bold rounded-xl text-[10px] sm:text-xs py-2 px-3 flex justify-center items-center gap-1 shadow-md shadow-brand/10 hover:bg-brand/90 transition-all active:scale-95">
                  <span>{menuData[langKey].addToCart}</span>
                  <span className="tabular-nums">(${totalPrice.toFixed(2)})</span>
                </button>
              </div>

            </div>
          </div>

          {/* Floating QR Code Badge (Middle-Right) */}
          <div 
            onClick={triggerScan}
            className="absolute -right-2 sm:-right-6 top-[35%] z-30 flex h-20 w-20 sm:h-24 sm:w-24 flex-col items-center justify-center rounded-full bg-brand/10 border-2 border-brand/20 shadow-xl backdrop-blur-md transition-all duration-300 hover:scale-110 hover:shadow-brand/20 active:scale-95 cursor-pointer"
          >
            <div className="text-brand">
              <svg className="h-10 w-10 sm:h-12 sm:w-12" fill="currentColor" viewBox="0 0 24 24">
                <path d="M3 3h6v6H3V3zm2 2v2h2V5H5zm8-2h6v6h-6V3zm2 2v2h2V5h-2zM3 13h6v6H3v-6zm2 2v2h2v-2H5zm13-2h3v3h-3v-3zm0 5h3v3h-3v-3zM13 13h3v3h-3v-3zm0 5h3v3h-3v-3zm3-2h3v1h-3v-1zm-3-2h1v1h-1v-1zm5 0h1v1h-1v-1zm-2 2h1v1h-1v-1zM3 21h3v-1H3v1zm1-1V9H0V7h2V5h2V3h2v2h2v2h1v2h2v1h-2v1h-1v1H8v2H6v1h2v1H6v1H4zm14-11V6h-1V5h-1V4h-1V3h-1V2h3v1h1v1h1v1h1v1h1v1h-3zm-2 15v-1h-2v-1h-1v-1h-1v1h-1v1h-1v1h1v1h1v1h1v-1h1v-1h2z" />
              </svg>
            </div>
            <span className="text-[7px] sm:text-[8px] font-bold text-brand uppercase tracking-wider mt-0.5">
              {menuData[langKey].qrScanMe}
            </span>
          </div>

        </div>

        {/* RIGHT — copy (dir follows locale) */}
        <div
          className="order-2 flex min-w-0 flex-col justify-center text-center lg:text-start"
          dir={dir}
        >
          <div className="rounded-[1.75rem] border border-white/[0.07] bg-white/[0.03] px-6 py-8 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-xl sm:px-8 sm:py-10 lg:rounded-2xl lg:py-12">
            <div ref={badgeRef} className="flex justify-center lg:justify-start">
              <span className="safrah-hero-badge">
                <span className="safrah-hero-badge-dot" aria-hidden />
                {t("landing.badge")}
              </span>
            </div>

            <h1
              ref={titleRef}
              className="safrah-hero-headline mt-8 text-balance text-4xl font-medium tracking-tight text-white sm:text-5xl lg:mt-9 lg:text-[2.65rem] lg:leading-[1.12] xl:text-[2.95rem]"
            >
              {t("landing.hero.headline")}
            </h1>

            <p
              ref={subRef}
              className="safrah-hero-sub mx-auto mt-6 max-w-lg text-pretty lg:mx-0"
            >
              {t("landing.hero.sub")}
            </p>

            <div ref={ctaRef} className="mt-10 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
              <Link href="/auth/register" className="safrah-cta-primary">
                {t("landing.hero.cta")}
              </Link>
              <a href="#showcase" className="safrah-cta-glass">
                {t("landing.nav.showcase")}
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
