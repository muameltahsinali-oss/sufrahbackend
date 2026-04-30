"use client";

import Link from "next/link";
import { MENU_TEMPLATE_CATALOG } from "../../lib/menuTemplateCatalog";
import { useI18n } from "../../lib/i18n/useI18n";

function TemplateCard({ template, isAr }) {
  const isFree = template.plan === "free";

  return (
    <article className="overflow-hidden rounded-2xl border border-black/10 bg-white shadow-sm">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={template.previewSrc}
        alt={template.previewAlt || template.name}
        className="h-44 w-full object-cover"
        loading="lazy"
      />
      <div className="p-4">
        <div className="mb-2 flex items-center justify-between gap-3">
          <h3 className="text-base font-semibold text-ink">{template.name}</h3>
          <span
            className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
              isFree ? "bg-emerald-100 text-emerald-700" : "bg-brand/10 text-brand"
            }`}
          >
            {isFree ? (isAr ? "مجاني" : "Free") : isAr ? "مدفوع" : "Paid"}
          </span>
        </div>
        <p className="text-sm leading-6 text-ash">{template.description}</p>
      </div>
    </article>
  );
}

export default function PublicTemplatesPage() {
  const { isAr } = useI18n();
  const freeTemplates = MENU_TEMPLATE_CATALOG.filter((template) => template.plan === "free");
  const paidTemplates = MENU_TEMPLATE_CATALOG.filter((template) => template.plan === "pro");

  return (
    <main className="min-h-dvh bg-paper px-4 py-14 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <header className="mb-10">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand">
            {isAr ? "القوالب" : "Templates"}
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            {isAr ? "جميع قوالب طاولة" : "All Tawlah templates"}
          </h1>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-ash sm:text-base">
            {isAr
              ? "هنا تظهر كل القوالب المتاحة، مع توضيح القوالب المجانية والمدفوعة."
              : "Browse all available templates with clear free vs paid labels."}
          </p>
        </header>

        <section>
          <h2 className="mb-5 text-xl font-semibold text-ink">{isAr ? "القوالب المجانية" : "Free templates"}</h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {freeTemplates.map((template) => (
              <TemplateCard key={template.id} template={template} isAr={isAr} />
            ))}
          </div>
        </section>

        <section className="mt-12">
          <h2 className="mb-5 text-xl font-semibold text-ink">{isAr ? "القوالب المدفوعة" : "Paid templates"}</h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {paidTemplates.map((template) => (
              <TemplateCard key={template.id} template={template} isAr={isAr} />
            ))}
          </div>
        </section>

        <div className="mt-12">
          <Link
            href="/auth/register?next=%2Fdashboard%2Ftemplates"
            className="inline-flex items-center rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white hover:opacity-95"
          >
            {isAr ? "ابدأ واختر قالبك" : "Start and choose your template"}
          </Link>
        </div>
      </div>
    </main>
  );
}
