"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useBodyScrollLock } from "../../lib/dom/bodyScrollLock";
import { subscribePlaceholderImagesBusy } from "../../lib/ai/placeholderImagesProgress";
import { isSmartPlaceholderImagesEnabled } from "../../lib/ai/placeholderImages.shared";
import { useI18n } from "../../lib/i18n/useI18n";
import { cn } from "../ui/cn";
import { useClientMounted } from "../../lib/hooks/useClientMounted";

function Spinner({ className = "" }) {
  return (
    <span
      className={cn(
        "inline-block h-10 w-10 animate-spin rounded-full border-[3px] border-emerald-600 border-t-transparent",
        className,
      )}
      aria-hidden
    />
  );
}

export function PlaceholderImagesLoadingOverlay({ open }) {
  const { t } = useI18n();
  const mounted = useClientMounted();

  useBodyScrollLock(open);

  if (!mounted || !open) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="placeholder-images-loading-title"
      aria-describedby="placeholder-images-loading-note"
    >
      <div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-6 shadow-2xl">
        <div className="flex flex-col items-center text-center">
          <Spinner />
          <h2
            id="placeholder-images-loading-title"
            className="mt-5 text-base font-semibold tracking-tight text-zinc-900"
          >
            {t("items.placeholderImages.loadingTitle")}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-zinc-600">
            {t("items.placeholderImages.loadingSubtitle")}
          </p>
        </div>
        <div
          id="placeholder-images-loading-note"
          className="mt-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-relaxed text-amber-900"
        >
          <p className="font-medium">{t("items.placeholderImages.loadingNoteTitle")}</p>
          <p className="mt-1 text-amber-800/90">{t("items.placeholderImages.loadingNote")}</p>
        </div>
      </div>
    </div>,
    document.body,
  );
}

export default function PlaceholderImagesLoadingHost() {
  const [busy, setBusy] = useState(false);
  const smartPlaceholdersEnabled = isSmartPlaceholderImagesEnabled();

  useEffect(() => {
    if (!smartPlaceholdersEnabled) return undefined;
    return subscribePlaceholderImagesBusy(setBusy);
  }, [smartPlaceholdersEnabled]);

  if (!smartPlaceholdersEnabled) return null;

  return <PlaceholderImagesLoadingOverlay open={busy} />;
}
