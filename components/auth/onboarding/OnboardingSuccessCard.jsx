"use client";

import { useEffect, useRef } from "react";
import QRCode from "qrcode";
import { Button } from "../../ui/Button";
import { Card, CardContent, CardHeader } from "../../ui/Card";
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

export default function OnboardingSuccessCard({ menuUrl, menuName, onViewMenu, onGoDashboard, onCopyLink }) {
  const { t } = useI18n();
  const canvasRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    async function drawQr() {
      if (!menuUrl || !canvasRef.current) return;
      try {
        await QRCode.toCanvas(canvasRef.current, menuUrl, {
          width: 220,
          margin: 2,
          errorCorrectionLevel: "M",
        });
      } catch {
        if (!cancelled) {
          // keep screen usable even if QR fails
        }
      }
    }
    drawQr();
    return () => {
      cancelled = true;
    };
  }, [menuUrl]);

  return (
    <div className="flex w-full flex-1 flex-col justify-center px-4 py-8 sm:px-6 lg:px-10 xl:px-14">
      <Card className="mx-auto w-full max-w-2xl border border-emerald-200 bg-white shadow-[0_20px_50px_-14px_rgba(16,185,129,0.2)]">
        <CardHeader className="space-y-4">
          <div className="flex flex-wrap items-center gap-2 sm:gap-4">
            <StepPill done index={1} label={t("auth.onboarding.steps.verify")} />
            <StepPill done index={2} label={t("auth.onboarding.steps.setup")} />
            <StepPill active index={3} label={t("auth.onboarding.steps.success")} />
          </div>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">{t("auth.onboarding.success.title")}</h1>
            <p className="mt-1 text-sm text-zinc-600">{t("auth.onboarding.success.subtitle", { name: menuName || t("common.menu") })}</p>
          </div>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="flex justify-center">
            <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-soft">
              <canvas ref={canvasRef} />
            </div>
          </div>

          <div className="rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm text-zinc-700">
            <div className="font-semibold text-zinc-900">{t("auth.onboarding.success.linkLabel")}</div>
            <div className="mt-1 break-all">{menuUrl}</div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button variant="secondary" onClick={onCopyLink}>
              {t("auth.onboarding.success.copy")}
            </Button>
            <Button onClick={onViewMenu}>{t("auth.onboarding.success.viewMenu")}</Button>
            <Button variant="ghost" onClick={onGoDashboard}>
              {t("auth.onboarding.success.goDashboard")}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
