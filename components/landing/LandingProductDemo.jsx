"use client";

import { useEffect, useState } from "react";
import { useI18n } from "../../lib/i18n/useI18n";
import { cn } from "../ui/cn";

const DEMO_STEPS = [
  {
    id: "photo",
    title: { ar: "① صوّر قائمتك", en: "① Snap your menu" },
    desc: {
      ar: "ارفع صورة للمنيو الورقي أو PDF — بدون كتابة يدوية.",
      en: "Upload a photo of your paper menu or PDF — no manual typing.",
    },
  },
  {
    id: "ai",
    title: { ar: "② الذكاء الاصطناعي يستخرج الأصناف", en: "② AI extracts items" },
    desc: {
      ar: "طاولة تقرأ الأسماء والأسعار وتبني التصنيفات تلقائياً.",
      en: "Tawlah reads names, prices, and builds categories automatically.",
    },
  },
  {
    id: "edit",
    title: { ar: "③ راجع وعدّل", en: "③ Review & tweak" },
    desc: {
      ar: "أضف صور الأطباق، عدّل الأسعار، واختر قالباً يناسب مطعمك.",
      en: "Add dish photos, adjust prices, and pick a template that fits.",
    },
  },
  {
    id: "publish",
    title: { ar: "④ انشر QR والرابط", en: "④ Publish QR & link" },
    desc: {
      ar: "شارك الرابط أو اطبع QR — الزبون يطلب من جواله مباشرة.",
      en: "Share your link or print a QR — guests order from their phone.",
    },
  },
];

function DemoPanel({ stepId, isAr }) {
  if (stepId === "photo") {
    return (
      <div className="relative mx-auto aspect-[4/5] max-w-[220px] overflow-hidden rounded-2xl border border-black/10 bg-white shadow-card">
        <div className="border-b border-black/5 bg-mist/50 px-3 py-2 text-[10px] font-semibold text-ash">
          {isAr ? "رفع صورة المنيو" : "Upload menu photo"}
        </div>
        <div className="p-3">
          <div className="rounded-lg border-2 border-dashed border-brand/30 bg-brand/5 p-4 text-center">
            <span className="text-2xl" aria-hidden>📷</span>
            <p className="mt-2 text-[10px] font-medium text-brand">
              {isAr ? "صورة قائمة ورقية" : "Paper menu photo"}
            </p>
          </div>
          <div className="mt-3 space-y-1.5 opacity-60">
            <div className="h-2 rounded bg-mist" />
            <div className="h-2 w-4/5 rounded bg-mist" />
            <div className="h-2 w-3/5 rounded bg-mist" />
          </div>
        </div>
      </div>
    );
  }

  if (stepId === "ai") {
    return (
      <div className="relative mx-auto max-w-[260px] rounded-2xl border border-black/10 bg-white p-4 shadow-card">
        <div className="flex items-center gap-2 text-[10px] font-semibold text-brand">
          <span className="h-2 w-2 animate-pulse rounded-full bg-brand" aria-hidden />
          {isAr ? "جاري التحليل بالذكاء الاصطناعي…" : "AI analyzing…"}
        </div>
        <ul className="mt-3 space-y-2">
          {(isAr
            ? ["برجر كلاسيك — 8,500 د.ع", "بطاطس — 3,500 د.ع", "عصير — 2,000 د.ع"]
            : ["Classic Burger — 8,500 IQD", "Fries — 3,500 IQD", "Juice — 2,000 IQD"]
          ).map((line) => (
            <li
              key={line}
              className="rounded-lg border border-brand/15 bg-brand/5 px-2.5 py-1.5 text-[11px] font-medium text-ink animate-in fade-in duration-500"
            >
              {line}
            </li>
          ))}
        </ul>
      </div>
    );
  }

  if (stepId === "edit") {
    return (
      <div className="relative mx-auto max-w-[260px] rounded-2xl border border-black/10 bg-white p-3 shadow-card">
        <p className="text-[10px] font-semibold text-ash">{isAr ? "محرر القائمة" : "Menu editor"}</p>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <div className="rounded-lg bg-mist/60 p-2 text-[10px] text-graphite">{isAr ? "برغر" : "Burgers"}</div>
          <div className="rounded-lg bg-mist/60 p-2 text-[10px] text-graphite">{isAr ? "مشروبات" : "Drinks"}</div>
        </div>
        <div className="mt-2 flex items-center gap-2 rounded-lg border border-black/5 p-2">
          <div className="h-10 w-10 rounded-md bg-sand/80" aria-hidden />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[11px] font-semibold text-ink">{isAr ? "برجر كلاسيك" : "Classic Burger"}</p>
            <p className="text-[10px] text-brand">8,500 {isAr ? "د.ع" : "IQD"}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative mx-auto flex max-w-[260px] flex-col items-center gap-3 rounded-2xl border border-black/10 bg-white p-4 shadow-card">
      <div className="grid h-24 w-24 grid-cols-4 gap-0.5 rounded-lg border border-black/10 p-1.5">
        {Array.from({ length: 16 }).map((_, i) => (
          <span key={i} className={cn("rounded-sm", i % 3 === 0 ? "bg-ink" : "bg-mist")} />
        ))}
      </div>
      <p className="text-center text-[11px] font-semibold text-brand">tawlah.rest/your-menu</p>
      <span className="rounded-full bg-brand/10 px-3 py-1 text-[10px] font-semibold text-brand">
        {isAr ? "جاهز للنشر ✓" : "Ready to publish ✓"}
      </span>
    </div>
  );
}

export function LandingProductDemo() {
  const { isAr } = useI18n();
  const [active, setActive] = useState(0);
  const L = (v) => (isAr ? v.ar : v.en);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;
    const id = window.setInterval(() => {
      setActive((c) => (c + 1) % DEMO_STEPS.length);
    }, 4000);
    return () => window.clearInterval(id);
  }, []);

  const step = DEMO_STEPS[active];

  return (
    <section id="smart-import" className="scroll-mt-24 border-t border-black/5 bg-mist/30">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="max-w-2xl" data-reveal>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand">
              {isAr ? "استيراد ذكي من صورة" : "Smart import from photo"}
            </p>
            <span className="rounded-full bg-brand/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-brand">
              {isAr ? "جديد" : "New"}
            </span>
          </div>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            {isAr ? "ارفع صورة قائمتك… وطاولة تجهّز البيانات لك" : "Upload a menu photo — Tawlah prepares the data for you"}
          </h2>
          <p className="mt-4 text-base leading-7 text-ash">
            {isAr
              ? "ميزة تسريع اختيارية ضمن المنصة: الذكاء الاصطناعي يستخرج الأصناف والأسعار من صورة المنيو، وأنت تراجع وتعدّل قبل النشر."
              : "An optional speed boost within the platform: AI extracts items and prices from a menu photo, and you review and adjust before publishing."}
          </p>
        </div>

        <div className="mt-10 grid items-center gap-10 lg:grid-cols-[1fr_1fr]">
          <div className="space-y-2">
            {DEMO_STEPS.map((s, i) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setActive(i)}
                className={cn(
                  "w-full rounded-xl border px-4 py-3 text-start transition duration-200",
                  active === i
                    ? "border-brand/40 bg-white shadow-sm"
                    : "border-black/5 bg-white/80 hover:border-brand/20",
                )}
              >
                <p className={cn("text-sm font-semibold", active === i ? "text-brand" : "text-ink")}>{L(s.title)}</p>
                <p className="mt-1 text-xs leading-relaxed text-ash">{L(s.desc)}</p>
              </button>
            ))}
          </div>

          <div className="flex min-h-[280px] items-center justify-center rounded-2xl border border-black/5 bg-gradient-to-b from-white to-paper p-6">
            <DemoPanel stepId={step.id} isAr={isAr} />
          </div>
        </div>
      </div>
    </section>
  );
}
