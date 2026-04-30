"use client";

import { useEffect, useState } from "react";
import { useI18n } from "../../lib/i18n/useI18n";
import { Reveal } from "./Reveal";

export function BeforeAfterSection() {
  const { t, dir, isAr } = useI18n();
  const templateSlides = [
    {
      id: "modern",
      en: "Modern",
      ar: "عصري",
      accent: "bg-brand",
      soft: "bg-brand/10",
      images: [
        "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=120&h=120",
        "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=120&h=120",
        "https://images.unsplash.com/photo-1547592166-23ac45744acd?auto=format&fit=crop&w=120&h=120",
      ],
    },
    {
      id: "coffee",
      en: "Cafe",
      ar: "مقهى",
      accent: "bg-amber-500",
      soft: "bg-amber-100",
      images: [
        "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=120&h=120",
        "https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=120&h=120",
        "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=120&h=120",
      ],
    },
    {
      id: "luxury",
      en: "Luxury",
      ar: "فاخر",
      accent: "bg-violet-600",
      soft: "bg-violet-100",
      images: [
        "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=120&h=120",
        "https://images.unsplash.com/photo-1604908554027-4f6a7f6b3fb2?auto=format&fit=crop&w=120&h=120",
        "https://images.unsplash.com/photo-1481931715705-36f8e3118594?auto=format&fit=crop&w=120&h=120",
      ],
    },
  ];
  const [activeTemplate, setActiveTemplate] = useState(0);

  useEffect(() => {
    const ticker = window.setInterval(() => {
      setActiveTemplate((current) => (current + 1) % templateSlides.length);
    }, 2300);

    return () => window.clearInterval(ticker);
  }, [templateSlides.length]);

  return (
    <section className="relative border-t border-black/10 bg-paper px-4 py-16 sm:px-6 lg:px-8" dir={dir}>
      <div className="mx-auto max-w-6xl lg:px-3">
        <Reveal duration={0.7} y={22}>
          <h2 className="text-center text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            {t("landing.before.title")}
          </h2>
        </Reveal>

        <div className="mt-14 grid gap-8 lg:grid-cols-2 lg:gap-10">
          <Reveal duration={0.5} y={24} ease="power2.out" className="lg:translate-y-3">
            <div className="flex h-full flex-col rounded-xl border border-black/10 bg-white p-6 sm:p-8">
              <div className="mb-6 flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-mist text-lg" aria-hidden>
                  📄
                </span>
                <h3 className="text-lg font-semibold text-ink">{t("landing.before.paper")}</h3>
              </div>
              <p className="text-sm leading-relaxed text-ash">{t("landing.before.paperd")}</p>
              <div className="relative mt-8 flex flex-1 items-center justify-center rounded-xl border border-black/10 bg-mist/50 p-4 sm:p-6">
                {/* Realistic Paper Card Mockup */}
                <div className="relative h-[220px] w-[150px] -rotate-3 overflow-hidden rounded-[2px] bg-[#f8f7f2] p-4 shadow-[0_10px_30px_rgba(0,0,0,0.12)] transition duration-300 hover:rotate-[-2deg]">
                  <div className="absolute inset-0 bg-gradient-to-tr from-black/5 via-transparent to-white/40 mix-blend-multiply" />
                  <div className="absolute left-1/4 top-0 h-full w-[1px] bg-black/5" />
                  <div className="relative z-10 flex flex-col gap-3 font-serif text-black/80">
                     <div className="border-b border-black/10 pb-2 text-center">
                       <span className="text-[11px] font-bold tracking-widest text-[#2c2a26] uppercase">{isAr ? "القائمة" : "Menu"}</span>
                     </div>
                     <div className="space-y-1.5 pt-1">
                       <div className="flex justify-between border-b border-black/[0.03] pb-1 text-[9px] relative">
                         <span className="font-semibold text-[#3d3a35]">{isAr ? "إسبريسو" : "Espresso"}</span>
                         <span className="text-[#5c5851]">$3.0</span>
                         {/* Hand written scribble */}
                         <span className="absolute -right-3 top-[-2px] text-[8px] text-red-600/60 rotate-[-15deg] italic font-sans font-bold stroke-red-600 stroke-1 border border-red-600/30 rounded-full px-[3px] scale-75">{isAr ? "غير متوفر" : "Out"}</span>
                       </div>
                       <div className="flex justify-between border-b border-black/[0.03] pb-1 text-[9px]">
                         <span className="font-semibold text-[#3d3a35]">{isAr ? "لاتيه" : "Latte"}</span>
                         <span className="text-[#5c5851]">$4.5</span>
                       </div>
                       <div className="flex justify-between text-[9px]">
                         <span className="font-semibold text-[#3d3a35]">{isAr ? "معجنات" : "Pastry"}</span>
                         <span className="text-[#5c5851] relative">
                           <span className="line-through decoration-black/50 opacity-60">$5.0</span> <span className="text-black/90 font-bold">$6.0</span>
                         </span>
                       </div>
                     </div>
                     <div className="mt-2 text-center text-[7px] italic text-[#7a756b] opacity-80 leading-tight">
                       {isAr ? "الأسعار قد تتغير." : "Prices subject to change."}<br />
                       {isAr ? "يرجى سؤال الطاقم عن مسببات الحساسية." : "Please ask staff for allergens."}
                     </div>
                  </div>
                  {/* Coffee Stain Overlay */}
                  <div className="absolute -bottom-4 -left-3 h-16 w-16 rounded-full border-[4px] border-[#6b4a2d]/10 mix-blend-multiply filter blur-[0.5px]" />
                </div>
              </div>
            </div>
          </Reveal>

          <Reveal delay={80} duration={0.5} y={24} ease="power2.out" className="lg:-translate-y-2">
            <div className="relative flex h-full flex-col overflow-hidden rounded-xl border border-black/10 bg-white p-6 sm:p-8">
              <div className="mb-6 flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand/12 text-lg text-brand" aria-hidden>
                  ✦
                </span>
                <h3 className="text-lg font-semibold text-ink">{t("landing.before.digital")}</h3>
              </div>
              <p className="relative text-sm leading-relaxed text-ash">{t("landing.before.digitald")}</p>
              <div className="relative mt-8 flex flex-1 items-center justify-center rounded-xl border border-black/10 bg-mist/50 p-5">
                {/* Animated Tawlah template preview */}
                <div className="group relative h-full w-full max-w-[260px] overflow-hidden rounded-xl border border-black/10 bg-white shadow-[0_10px_30px_rgba(0,0,0,0.08)]">
                  <div className={`absolute top-0 h-24 w-full transition-colors duration-500 ${templateSlides[activeTemplate].soft}`} />
                  <div className="relative z-10 p-4">
                    <div className="flex items-center justify-between border-b border-black/10 pb-3">
                      <div className="flex items-center gap-2">
                        <span className={`h-2.5 w-2.5 rounded-full ${templateSlides[activeTemplate].accent}`} />
                        <p className="text-[11px] font-semibold text-ink">
                          {isAr ? "قالب طاولة" : "Tawlah template"}
                        </p>
                      </div>
                      <span className="rounded-full border border-black/10 bg-white px-2 py-0.5 text-[10px] text-ash">
                        {isAr ? templateSlides[activeTemplate].ar : templateSlides[activeTemplate].en}
                      </span>
                    </div>

                    <div className="mt-4 space-y-3">
                      {[1, 2, 3].map((k) => (
                        <div
                          key={k}
                          className={`flex items-center gap-3 rounded-lg border border-black/10 bg-white p-2.5 transition-all duration-500 ${
                            k === ((activeTemplate % 3) + 1) ? "translate-x-0 opacity-100 shadow-sm" : "translate-x-1 opacity-80"
                          }`}
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={templateSlides[activeTemplate].images[k - 1]}
                            alt={isAr ? "صورة طبق" : "Dish photo"}
                            className="h-11 w-11 rounded-lg object-cover ring-1 ring-black/10"
                            loading="lazy"
                          />
                          <div className="flex-1 space-y-2">
                            <div className="h-2 w-24 rounded-full bg-silver" />
                            <div className="h-2 w-16 rounded-full bg-mist" />
                          </div>
                          <div className={`flex h-6 w-6 items-center justify-center rounded-lg text-[12px] font-bold text-white ${templateSlides[activeTemplate].accent}`}>
                            +
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="mt-3 flex items-center gap-1.5">
                      {templateSlides.map((slide, idx) => (
                        <span
                          key={slide.id}
                          className={`h-1.5 rounded-full transition-all duration-300 ${
                            idx === activeTemplate ? "w-5 bg-ink" : "w-2 bg-silver"
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
