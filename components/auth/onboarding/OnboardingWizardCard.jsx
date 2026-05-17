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
    <div className="flex w-full flex-1 flex-col justify-center px-4 py-8 sm:px-6 lg:px-10 xl:px-14">
      <Card className="mx-auto w-full max-w-2xl border border-brand/15 bg-white/95 shadow-[0_20px_50px_-14px_rgba(220,37,33,0.18)]">
        <CardHeader className="space-y-4">
          <div className="flex flex-wrap items-center gap-2 sm:gap-4">
            <StepPill done index={1} label={t("auth.onboarding.steps.verify")} />
            <StepPill active index={2} label={t("auth.onboarding.steps.setup")} />
            <StepPill index={3} label={t("auth.onboarding.steps.success")} />
          </div>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">{t("auth.onboarding.title")}</h1>
            <p className="mt-1 text-sm text-zinc-600">{t("auth.onboarding.subtitle")}</p>
          </div>
        </CardHeader>
        <CardContent className="space-y-5">
          {error ? (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</div>
          ) : null}

          <FloatingInput
            id="auth-onboarding-menu-name"
            value={menuName}
            onChange={(e) => onMenuNameChange(e.target.value)}
            label={t("auth.onboarding.menuName.label")}
            placeholder={t("auth.onboarding.menuName.placeholder")}
            inputClassName="border-brand/20"
          />

          <div className="grid gap-4 sm:grid-cols-[auto,1fr] sm:items-center">
            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-700">{t("auth.onboarding.logo.label")}</label>
              <label className="inline-flex cursor-pointer items-center rounded-lg border border-zinc-200 px-3 py-2 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50">
                {t("auth.onboarding.logo.cta")}
                <input type="file" accept="image/*" className="hidden" onChange={onLogoPick} />
              </label>
              <p className="text-xs text-zinc-500">{t("auth.onboarding.logo.hint")}</p>
            </div>
            <div className="relative flex h-24 w-24 items-center justify-center overflow-hidden rounded-xl border border-dashed border-zinc-300 bg-zinc-50 text-xs text-zinc-500">
              {logoPreviewUrl ? (
                <Image src={logoPreviewUrl} alt="" fill sizes="96px" className="object-cover" />
              ) : (
                t("auth.onboarding.logo.empty")
              )}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-zinc-700">{t("auth.onboarding.color.label")}</label>
            <div className="flex items-center gap-3">
              <input
                type="color"
                value={primaryColor}
                onChange={(e) => onPrimaryColorChange(e.target.value)}
                className="h-11 w-14 cursor-pointer rounded-lg border border-zinc-200 bg-white p-1"
                aria-label={t("auth.onboarding.color.label")}
              />
              <input
                value={primaryColor}
                onChange={(e) => onPrimaryColorChange(e.target.value)}
                className="h-11 w-full rounded-lg border border-zinc-200 px-3 text-sm text-zinc-900 outline-none focus:border-brand/40 focus:ring-2 focus:ring-brand/20"
                placeholder="#dc2626"
              />
            </div>
          </div>

          <label className="flex cursor-pointer items-center justify-between rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3">
            <div>
              <div className="text-sm font-semibold text-zinc-900">{t("auth.onboarding.samples.label")}</div>
              <p className="text-xs text-zinc-600">{t("auth.onboarding.samples.hint")}</p>
            </div>
            <input
              type="checkbox"
              checked={addSamples}
              onChange={(e) => onAddSamplesChange(e.target.checked)}
              className="h-5 w-5 rounded border-zinc-300 text-brand focus:ring-brand/30"
            />
          </label>

          <div className="flex justify-end">
            <Button onClick={onSubmit} loading={creating} disabled={creating || !menuName.trim()}>
              {creating ? t("auth.onboarding.creating") : t("auth.onboarding.createCta")}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
