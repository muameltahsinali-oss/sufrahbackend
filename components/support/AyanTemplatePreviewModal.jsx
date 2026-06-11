"use client";

import { X } from "lucide-react";
import { useI18n } from "../../lib/i18n/useI18n";
import { Button } from "../ui/Button";

export default function AyanTemplatePreviewModal({ open, preview, onClose, onSelect, busy = false }) {
  const { t, isAr } = useI18n();

  if (!open || !preview) return null;

  return (
    <div
      className="fixed inset-0 z-[90] flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4"
      dir={isAr ? "rtl" : "ltr"}
      onClick={onClose}
    >
      <div
        className="max-h-[92dvh] w-full overflow-y-auto rounded-t-2xl bg-white p-4 shadow-xl sm:max-w-lg sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex items-start justify-between gap-2">
          <div>
            <h3 className="text-base font-semibold text-ink">{preview.name}</h3>
            <p className="mt-0.5 text-xs text-ash">{preview.recommendedFor}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-ash hover:bg-mist"
            aria-label={t("common.close")}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {preview.previewImage ? (
          <div className="mb-3 overflow-hidden rounded-xl border border-black/8 bg-mist">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={preview.previewImage}
              alt={preview.previewAlt || preview.name}
              className="aspect-[16/10] w-full object-cover"
            />
          </div>
        ) : null}

        <div className="space-y-2 text-xs text-graphite">
          <p>
            <span className="font-medium text-ink">{t("support.ayan.wizard.experience")}: </span>
            {preview.experienceType} · {preview.layoutType}
          </p>
          {preview.navigation_style ? (
            <p>
              <span className="font-medium text-ink">{t("support.ayan.wizard.navigation")}: </span>
              {preview.navigation_style}
            </p>
          ) : null}
        </div>

        {preview.strengths?.length ? (
          <div className="mt-3">
            <p className="text-xs font-semibold text-ink">{preview.features_title || t("support.ayan.wizard.strengths")}</p>
            <ul className="mt-1 list-disc space-y-0.5 ps-4 text-xs text-graphite">
              {preview.strengths.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </div>
        ) : null}

        {preview.limitations?.length ? (
          <div className="mt-3">
            <p className="text-xs font-semibold text-ink">{preview.limits_title || t("support.ayan.wizard.limitations")}</p>
            <ul className="mt-1 list-disc space-y-0.5 ps-4 text-xs text-ash">
              {preview.limitations.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </div>
        ) : null}

        <div className="mt-4 flex flex-wrap gap-2">
          <Button
            className="flex-1 sm:flex-none"
            disabled={busy || preview.allowed === false}
            onClick={() => onSelect?.(preview.id)}
          >
            {t("support.ayan.wizard.useTemplate")}
          </Button>
          <Button variant="ghost" onClick={onClose}>
            {t("common.close")}
          </Button>
        </div>
      </div>
    </div>
  );
}
