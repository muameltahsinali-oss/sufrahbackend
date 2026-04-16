"use client";

import { useI18n } from "../../lib/i18n/useI18n";
import { Reveal } from "./Reveal";

export function BeforeAfterSection() {
  const { t, dir, isAr } = useI18n();

  return (
    <section className="relative border-t border-zinc-200 px-4 py-16 sm:px-6 lg:px-8" dir={dir}>
      <div className="mx-auto max-w-6xl lg:px-3">
        <Reveal duration={0.7} y={22}>
          <h2 className="text-center text-3xl font-semibold tracking-tight text-zinc-900 sm:text-4xl">
            {t("landing.before.title")}
          </h2>
        </Reveal>

        <div className="mt-14 grid gap-8 lg:grid-cols-2 lg:gap-10">
          <Reveal duration={0.5} y={24} ease="power2.out" className="lg:translate-y-3">
            <div className="flex h-full flex-col rounded-[1.35rem] border border-zinc-200 bg-white p-6 sm:p-8">
              <div className="mb-6 flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-zinc-100 text-lg" aria-hidden>
                  📄
                </span>
                <h3 className="text-lg font-semibold text-zinc-900">{t("landing.before.paper")}</h3>
              </div>
              <p className="text-sm leading-relaxed text-zinc-600">{t("landing.before.paperd")}</p>
              <div className="relative mt-8 flex flex-1 items-center justify-center rounded-xl border border-zinc-200 bg-zinc-50 p-4 sm:p-6">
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
            <div className="relative flex h-full flex-col overflow-hidden rounded-3xl border border-zinc-200 bg-white p-6 sm:p-8">
              <div className="mb-6 flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-50 text-lg text-emerald-700" aria-hidden>
                  ✦
                </span>
                <h3 className="text-lg font-semibold text-zinc-900">{t("landing.before.digital")}</h3>
              </div>
              <p className="relative text-sm leading-relaxed text-zinc-600">{t("landing.before.digitald")}</p>
              <div className="relative mt-8 flex flex-1 items-center justify-center rounded-2xl border border-zinc-200 bg-zinc-50 p-5">
                {/* Rich Digital App Mockup */}
                <div className="group relative h-full w-full max-w-[260px] overflow-hidden rounded-[1.25rem] border border-zinc-200 bg-white shadow-[0_10px_30px_rgba(0,0,0,0.08)]">
                  <div className="absolute top-0 h-24 w-full bg-zinc-50" />
                  <div className="relative z-10 p-4">
                    {/* Header */}
                    <div className="flex items-center gap-3 border-b border-zinc-200 pb-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src="https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&w=64&h=64" alt="Hero" className="h-10 w-10 shrink-0 rounded-lg object-cover ring-1 ring-zinc-200" />
                      <div className="flex-1">
                        <div className="h-2 w-20 rounded-full bg-zinc-300" />
                        <div className="mt-2 h-2 w-12 rounded-full bg-emerald-600" />
                      </div>
                      <div className="flex h-7 w-7 items-center justify-center rounded-full bg-zinc-100 text-[10px]">
                        🤍
                      </div>
                    </div>
                    {/* Items */}
                    <div className="mt-4 space-y-3">
                      {[1, 2].map((k) => (
                        <div key={k} className="flex cursor-pointer items-center gap-3 rounded-xl border border-zinc-200 bg-white p-2.5 transition duration-300 hover:bg-zinc-50">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img 
                            src={k === 1 ? "https://images.unsplash.com/photo-1511920170033-f8396924c648?auto=format&fit=crop&w=64&h=64" : "https://images.unsplash.com/photo-1495147466023-ac5c588e2e94?auto=format&fit=crop&w=64&h=64"} 
                            alt={`Item ${k}`} 
                            className="h-12 w-12 rounded-xl object-cover ring-1 ring-zinc-200" 
                          />
                          <div className="flex-1 space-y-2">
                            <div className="h-2 w-24 rounded-full bg-zinc-300" />
                            <div className="h-2 w-16 rounded-full bg-zinc-200" />
                          </div>
                          <div className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-600 text-[14px] font-bold text-white">
                            +
                          </div>
                        </div>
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
