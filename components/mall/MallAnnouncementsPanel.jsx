"use client";

import { X } from "lucide-react";
import { useI18n } from "../../lib/i18n/useI18n";

export default function MallAnnouncementsPanel({ open, onClose, announcements = [] }) {
  const { t } = useI18n();
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center bg-black/50 p-4 backdrop-blur-sm sm:items-center" role="dialog" aria-modal="true" onClick={onClose}>
      <div
        className="mb-safe-overlay w-full max-w-md max-h-[min(88vh,640px)] overflow-y-auto rounded-t-3xl rounded-b-2xl bg-white p-5 shadow-2xl sm:rounded-2xl sm:mb-0"
        dir="rtl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-base font-extrabold text-slate-900">{t("mall.public.announcementsTitle")}</h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-slate-500 hover:bg-slate-100"
            aria-label={t("menu.nav.close")}
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        {announcements.length === 0 ? (
          <p className="text-sm text-slate-500">{t("mall.public.noAnnouncements")}</p>
        ) : (
          <div className="max-h-[60vh] space-y-3 overflow-y-auto">
            {announcements.map((ann) => (
              <div key={ann.id} className="rounded-xl border border-slate-100 bg-slate-50 p-3.5">
                <h4 className="text-sm font-bold text-slate-900">{ann.title}</h4>
                {(ann.content || ann.body) ? (
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">{ann.content || ann.body}</p>
                ) : null}
              </div>
            ))}
          </div>
        )}
      </div>
      <style jsx global>{`
        .mb-safe-overlay {
          margin-bottom: max(1rem, env(safe-area-inset-bottom, 1rem));
        }
        @media (min-width: 640px) {
          .mb-safe-overlay { margin-bottom: 0; }
        }
      `}</style>
    </div>
  );
}
