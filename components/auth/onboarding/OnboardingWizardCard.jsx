"use client";

import Image from "next/image";
import { Button } from "../../ui/Button";
import { Card, CardContent, CardHeader } from "../../ui/Card";
import { FloatingInput } from "../../ui/FloatingInput";
import { useI18n } from "../../../lib/i18n/useI18n";
import { TEMPLATE_REGISTRY } from "../../../templates/registry";
import { DEFAULT_TEMPLATE_ID } from "../../../templates/registryMeta";
import TemplateLivePreview from "../../templates/TemplateLivePreview";
import TemplatePreviewErrorBoundary from "./TemplatePreviewErrorBoundary";

function StepPill({ done, active, index, label }) {
  return (
    <div className="flex items-center gap-2">
      <div
        className={[
          "inline-flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold transition-all duration-200",
          done ? "bg-emerald-600 text-white shadow-sm" : active ? "bg-brand text-white shadow-md scale-105" : "bg-zinc-100 text-zinc-500",
        ].join(" ")}
      >
        {done ? "✓" : index}
      </div>
      <span className={["text-xs sm:text-sm transition-all duration-200", active ? "font-bold text-zinc-900" : "text-zinc-500"].join(" ")}>
        {label}
      </span>
    </div>
  );
}

export default function OnboardingWizardCard({
  step = 0,
  menuName,
  primaryColor,
  logoPreviewUrl,
  selectedTemplateId = DEFAULT_TEMPLATE_ID,
  creating,
  error,
  onMenuNameChange,
  onPrimaryColorChange,
  onLogoPick,
  onTemplateSelect,
  onNext,
  onBack,
  onSelectDishesOption,
}) {
  const { t, isAr } = useI18n();

  // Filter templates to display in onboarding selection
  const templates = TEMPLATE_REGISTRY.filter((tmpl) => !tmpl.meta.hidden).slice(0, 6);

  return (
    <div className="flex w-full flex-1 flex-col justify-center px-4 py-2 sm:px-6 lg:px-10 xl:px-14 animate-fade-in">
      <Card className="mx-auto w-full max-w-3xl border border-brand/15 bg-white/95 shadow-[0_20px_50px_-14px_rgba(220,37,33,0.18)] rounded-3xl overflow-hidden backdrop-blur-md">
        <CardHeader className="space-y-4 p-5 sm:p-7 pb-3 border-b border-zinc-100 bg-zinc-50/50">
          <div className="flex flex-wrap items-center gap-3 sm:gap-5 justify-start">
            <StepPill done index={1} label={t("auth.onboarding.steps.verify")} />
            <StepPill active={step === 0} done={step > 0} index={2} label={t("auth.onboarding.steps.setup")} />
            <StepPill active={step === 1} done={step > 1} index={3} label={t("auth.onboarding.steps.theme")} />
            <StepPill active={step === 2} index={4} label={t("auth.onboarding.steps.dishes")} />
          </div>
          <div className="text-start">
            <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
              {step === 0 && t("auth.onboarding.title")}
              {step === 1 && (isAr ? "اختر الثيم الرئيسي لمطعمك" : "Choose your restaurant theme")}
              {step === 2 && (isAr ? "كيف ترغب في إضافة أطباقك؟" : "How would you like to add your dishes?")}
            </h1>
            <p className="mt-1.5 text-xs sm:text-sm text-zinc-500 leading-relaxed">
              {step === 0 && t("auth.onboarding.subtitle")}
              {step === 1 && (isAr ? "اختر التصميم الذي يعبر عن هوية مطعمك بشكل أفضل. يمكنك تغييره لاحقاً في أي وقت." : "Select the design that best represents your brand. You can change it anytime later.")}
              {step === 2 && (isAr ? "اختر الطريقة الأنسب لك لبناء قائمة الطعام الخاصة بك الآن." : "Select the best method for you to build your food menu now.")}
            </p>
          </div>
        </CardHeader>

        <CardContent className="space-y-6 p-5 sm:p-7 pt-5">
          {error ? (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700 text-start animate-shake">
              {error}
            </div>
          ) : null}

          {/* STEP 0: Menu Setup */}
          {step === 0 && (
            <div className="space-y-5">
              <FloatingInput
                id="auth-onboarding-menu-name"
                value={menuName}
                onChange={(e) => onMenuNameChange(e.target.value)}
                label={t("auth.onboarding.menuName.label")}
                placeholder={t("auth.onboarding.menuName.placeholder")}
                inputClassName="border-brand/20 text-start text-sm sm:text-base h-12"
                accent="brand"
              />

              <div className="space-y-2">
                <label className="block text-sm font-semibold text-zinc-800 text-start">
                  {t("auth.onboarding.logo.label")}
                </label>
                <div className="flex flex-wrap items-center gap-4 bg-zinc-50/50 p-3 rounded-2xl border border-zinc-100">
                  {/* Clickable Preview Box */}
                  <label
                    htmlFor="logo-file-input"
                    className="relative flex h-20 w-20 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-zinc-300 bg-white text-xs font-semibold text-zinc-500 hover:border-brand/40 hover:bg-zinc-50 transition-all shadow-sm hover:scale-105"
                  >
                    {logoPreviewUrl ? (
                      <Image src={logoPreviewUrl} alt="" fill sizes="80px" className="object-cover" />
                    ) : (
                      <div className="flex flex-col items-center gap-1 p-1 text-center text-[10px] text-zinc-400">
                        <span className="text-2xl">📷</span>
                        <span>{t("auth.onboarding.logo.empty")}</span>
                      </div>
                    )}
                  </label>

                  {/* Upload CTA and Hint */}
                  <div className="space-y-1.5 text-start">
                    <label
                      htmlFor="logo-file-input"
                      className="inline-flex cursor-pointer items-center rounded-xl border border-zinc-200 bg-white px-4 py-2 text-xs font-bold text-zinc-700 shadow-sm transition hover:bg-zinc-50 active:scale-95 hover:border-zinc-300"
                    >
                      {t("auth.onboarding.logo.cta")}
                    </label>
                    <p className="text-xs text-zinc-400">{t("auth.onboarding.logo.hint")}</p>
                  </div>
                </div>
                <input
                  id="logo-file-input"
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={onLogoPick}
                />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-semibold text-zinc-800 text-start">
                  {t("auth.onboarding.color.label")}
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={primaryColor}
                    onChange={(e) => onPrimaryColorChange(e.target.value)}
                    className="h-12 w-16 cursor-pointer rounded-xl border border-zinc-200 bg-white p-1.5 shadow-sm hover:scale-105 transition-transform"
                    aria-label={t("auth.onboarding.color.label")}
                  />
                  <input
                    value={primaryColor}
                    onChange={(e) => onPrimaryColorChange(e.target.value)}
                    className="h-12 w-full rounded-xl border border-zinc-200 px-4 text-sm text-zinc-900 outline-none focus:border-brand/40 focus:ring-2 focus:ring-brand/20 shadow-sm font-mono text-start"
                    placeholder="#dc2626"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 1: Theme Selection */}
          {step === 1 && (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 max-h-[450px] overflow-y-auto pr-1">
              {templates.map((tmpl) => {
                const isSelected = selectedTemplateId === tmpl.id;
                const name = t(tmpl.meta.nameKey) || tmpl.id;
                const desc = t(tmpl.meta.descKey) || tmpl.meta.targeting;
                return (
                  <button
                    key={tmpl.id}
                    type="button"
                    onClick={() => onTemplateSelect(tmpl.id)}
                    className={[
                      "group relative flex flex-col rounded-2xl border p-3 text-start transition-all duration-300 hover:shadow-md",
                      isSelected
                        ? "border-brand bg-brand/5 ring-2 ring-brand/20"
                        : "border-zinc-200 bg-white hover:border-zinc-300",
                    ].join(" ")}
                  >
                    {isSelected && (
                      <div className="absolute top-2.5 right-2.5 z-10 flex h-6 w-6 items-center justify-center rounded-full bg-brand text-white text-xs font-bold shadow-md">
                        ✓
                      </div>
                    )}
                    <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-zinc-100 bg-zinc-50">
                      <TemplatePreviewErrorBoundary
                        resetKey={`${tmpl.id}:${menuName}:${primaryColor}:${logoPreviewUrl}`}
                        fallbackLabel={t("auth.onboarding.previewUnavailable")}
                      >
                        <TemplateLivePreview
                          templateId={tmpl.id}
                          variant="card"
                          menuName={menuName || undefined}
                          primaryColor={primaryColor}
                          logo={logoPreviewUrl || undefined}
                          className="rounded-xl"
                        />
                      </TemplatePreviewErrorBoundary>
                    </div>
                    <div className="mt-3">
                      <h3 className="text-sm font-bold text-zinc-900 group-hover:text-brand transition-colors">
                        {name}
                      </h3>
                      <p className="mt-1 text-xs text-zinc-500 line-clamp-2 leading-relaxed">
                        {desc}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* STEP 2: Dishes Entry Options */}
          {step === 2 && (
            <div className="grid gap-4 sm:grid-cols-2">
              {/* Option 2: Photo OCR (Recommended/Highlighted) */}
              <button
                type="button"
                onClick={() => onSelectDishesOption("photo")}
                disabled={creating}
                className="group relative flex flex-col text-start p-5 rounded-2xl border border-brand/20 bg-brand/5 hover:bg-brand/10 transition-all duration-300 shadow-sm hover:shadow-md hover:-translate-y-0.5 border-2"
              >
                <div className="absolute -top-3 left-4 bg-brand text-white text-[10px] font-bold px-2.5 py-1 rounded-full shadow-sm">
                  {isAr ? "موصى به والأسرع" : "Recommended & Fastest"}
                </div>
                <div className="text-3xl mb-3 group-hover:scale-110 transition-transform">📷</div>
                <h3 className="text-base font-bold text-zinc-900 group-hover:text-brand transition-colors">
                  {t("auth.onboarding.options.photo.title")}
                </h3>
                <p className="mt-1.5 text-xs sm:text-sm text-zinc-500 leading-relaxed">
                  {t("auth.onboarding.options.photo.desc")}
                </p>
              </button>

              {/* Option 3: Voice */}
              <button
                type="button"
                onClick={() => onSelectDishesOption("voice")}
                disabled={creating}
                className="group flex flex-col text-start p-5 rounded-2xl border border-zinc-200 hover:border-zinc-300 hover:bg-zinc-50/50 transition-all duration-300 shadow-sm hover:shadow-md hover:-translate-y-0.5"
              >
                <div className="text-3xl mb-3 group-hover:scale-110 transition-transform">🎙️</div>
                <h3 className="text-base font-bold text-zinc-900 group-hover:text-brand transition-colors">
                  {t("auth.onboarding.options.voice.title")}
                </h3>
                <p className="mt-1.5 text-xs sm:text-sm text-zinc-500 leading-relaxed">
                  {t("auth.onboarding.options.voice.desc")}
                </p>
              </button>

              {/* Option 1: Manual */}
              <button
                type="button"
                onClick={() => onSelectDishesOption("manual")}
                disabled={creating}
                className="group flex flex-col text-start p-5 rounded-2xl border border-zinc-200 hover:border-zinc-300 hover:bg-zinc-50/50 transition-all duration-300 shadow-sm hover:shadow-md hover:-translate-y-0.5"
              >
                <div className="text-3xl mb-3 group-hover:scale-110 transition-transform">✍️</div>
                <h3 className="text-base font-bold text-zinc-900 group-hover:text-brand transition-colors">
                  {t("auth.onboarding.options.manual.title")}
                </h3>
                <p className="mt-1.5 text-xs sm:text-sm text-zinc-500 leading-relaxed">
                  {t("auth.onboarding.options.manual.desc")}
                </p>
              </button>

              {/* Option 4: Complete Later */}
              <button
                type="button"
                onClick={() => onSelectDishesOption("later")}
                disabled={creating}
                className="group flex flex-col text-start p-5 rounded-2xl border border-zinc-200 hover:border-zinc-300 hover:bg-zinc-50/50 transition-all duration-300 shadow-sm hover:shadow-md hover:-translate-y-0.5"
              >
                <div className="text-3xl mb-3 group-hover:scale-110 transition-transform">🚀</div>
                <h3 className="text-base font-bold text-zinc-900 group-hover:text-brand transition-colors">
                  {t("auth.onboarding.options.later.title")}
                </h3>
                <p className="mt-1.5 text-xs sm:text-sm text-zinc-500 leading-relaxed">
                  {t("auth.onboarding.options.later.desc")}
                </p>
              </button>
            </div>
          )}

          {/* Navigation Actions */}
          <div className="flex justify-between items-center pt-4 border-t border-zinc-100">
            {step > 0 ? (
              <Button
                type="button"
                variant="secondary"
                onClick={onBack}
                disabled={creating}
                className="px-5 py-2 hover:bg-zinc-100 active:scale-95"
              >
                {isAr ? "السابق" : "Back"}
              </Button>
            ) : (
              <div />
            )}

            {step < 2 ? (
              <Button
                type="button"
                onClick={onNext}
                disabled={step === 0 && !menuName.trim()}
                className="px-6 py-2.5 bg-brand text-white shadow-md shadow-brand/10 hover:shadow-brand/20 active:scale-95"
              >
                {isAr ? "الاستمرار" : "Continue"}
              </Button>
            ) : (
              <div />
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
