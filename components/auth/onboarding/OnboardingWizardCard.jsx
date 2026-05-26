"use client";

import Image from "next/image";
import { Button } from "../../ui/Button";
import { Card, CardContent, CardHeader } from "../../ui/Card";
import { FloatingInput } from "../../ui/FloatingInput";
import { useI18n } from "../../../lib/i18n/useI18n";

function StepPill({ done, active, index, label }) {
  return (
    <div className="flex items-center gap-2">
      <div
        className={[
          "inline-flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold",
          done ? "bg-emerald-600 text-white" : active ? "bg-brand text-white" : "bg-zinc-100 text-zinc-700",
        ].join(" ")}
      >
        {done ? "✓" : index}
      </div>
      <span className={["text-xs sm:text-sm", active ? "font-semibold text-zinc-900" : "text-zinc-600"].join(" ")}>
        {label}
      </span>
    </div>
  );
}

export default function OnboardingWizardCard({
  menuName,
  primaryColor,
  addSamples,
  logoPreviewUrl,
  creating,
  error,
  onMenuNameChange,
  onPrimaryColorChange,
  onAddSamplesChange,
  onLogoPick,
  onSubmit,
}) {
  const { t } = useI18n();

  return (
    <div className="flex w-full flex-1 flex-col justify-center px-4 py-2 sm:px-6 lg:px-10 xl:px-14">
      <Card className="mx-auto w-full max-w-2xl border border-brand/15 bg-white/95 shadow-[0_20px_50px_-14px_rgba(220,37,33,0.18)]">
        <CardHeader className="space-y-3 p-4 sm:p-5 pb-2">
          <div className="flex flex-wrap items-center gap-2 sm:gap-4 justify-start">
            <StepPill done index={1} label={t("auth.onboarding.steps.verify")} />
            <StepPill active index={2} label={t("auth.onboarding.steps.setup")} />
            <StepPill index={3} label={t("auth.onboarding.steps.success")} />
          </div>
          <div className="text-start">
            <h1 className="text-xl font-bold tracking-tight text-zinc-900">{t("auth.onboarding.title")}</h1>
            <p className="mt-1 text-xs text-zinc-500 leading-relaxed">{t("auth.onboarding.subtitle")}</p>
          </div>
        </CardHeader>
        <CardContent className="space-y-4 p-4 sm:p-5 pt-2 pb-4">
          {error ? (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700 text-start">{error}</div>
          ) : null}

          <FloatingInput
            id="auth-onboarding-menu-name"
            value={menuName}
            onChange={(e) => onMenuNameChange(e.target.value)}
            label={t("auth.onboarding.menuName.label")}
            placeholder={t("auth.onboarding.menuName.placeholder")}
            inputClassName="border-brand/20 text-start"
            accent="brand"
          />

          <div className="space-y-2">
            <label className="block text-xs font-semibold text-zinc-800 text-start">
              {t("auth.onboarding.logo.label")}
            </label>
            <div className="flex flex-wrap items-center gap-3">
              {/* Clickable Preview Box */}
              <label
                htmlFor="logo-file-input"
                className="relative flex h-16 w-16 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-zinc-200 bg-zinc-50/50 text-xs font-semibold text-zinc-500 hover:border-brand/40 hover:bg-zinc-50 transition-all shadow-sm"
              >
                {logoPreviewUrl ? (
                  <Image src={logoPreviewUrl} alt="" fill sizes="64px" className="object-cover" />
                ) : (
                  <div className="flex flex-col items-center gap-0.5 p-1 text-center text-[9px] text-zinc-400">
                    <span className="text-lg">📷</span>
                    <span>{t("auth.onboarding.logo.empty")}</span>
                  </div>
                )}
              </label>

              {/* Upload CTA and Hint */}
              <div className="space-y-1 text-start">
                <label
                  htmlFor="logo-file-input"
                  className="inline-flex cursor-pointer items-center rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-700 shadow-sm transition hover:bg-zinc-50 active:scale-95"
                >
                  {t("auth.onboarding.logo.cta")}
                </label>
                <p className="text-[10px] text-zinc-400">{t("auth.onboarding.logo.hint")}</p>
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
            <label className="block text-xs font-semibold text-zinc-800 text-start">
              {t("auth.onboarding.color.label")}
            </label>
            <div className="flex items-center gap-3">
              <input
                type="color"
                value={primaryColor}
                onChange={(e) => onPrimaryColorChange(e.target.value)}
                className="h-10 w-14 cursor-pointer rounded-lg border border-zinc-200 bg-white p-1 shadow-sm"
                aria-label={t("auth.onboarding.color.label")}
              />
              <input
                value={primaryColor}
                onChange={(e) => onPrimaryColorChange(e.target.value)}
                className="h-10 w-full rounded-lg border border-zinc-200 px-3 text-xs text-zinc-900 outline-none focus:border-brand/40 focus:ring-2 focus:ring-brand/20 shadow-sm font-mono text-start"
                placeholder="#dc2626"
              />
            </div>
          </div>

          <label className="flex cursor-pointer items-center justify-between rounded-xl border border-zinc-200 bg-zinc-50/50 px-4 py-2.5 hover:bg-zinc-50 transition-colors">
            <div className="text-start">
              <div className="text-xs font-semibold text-zinc-800">{t("auth.onboarding.samples.label")}</div>
              <p className="text-[10px] text-zinc-550 mt-0.5">{t("auth.onboarding.samples.hint")}</p>
            </div>
            <input
              type="checkbox"
              checked={addSamples}
              onChange={(e) => onAddSamplesChange(e.target.checked)}
              className="h-4.5 w-4.5 rounded border-zinc-300 text-brand focus:ring-brand/30 cursor-pointer"
            />
          </label>

          <div className="flex justify-end pt-2">
            <Button onClick={onSubmit} loading={creating} disabled={creating || !menuName.trim()} className="px-6 py-2.5">
              {creating ? t("auth.onboarding.creating") : t("auth.onboarding.createCta")}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
