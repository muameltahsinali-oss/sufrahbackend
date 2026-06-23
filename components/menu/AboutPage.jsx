"use client";

import { MapPin, Phone, Clock, Globe } from "lucide-react";
import { resolveAssetUrl } from "../../lib/api/assetUrl";
import { useI18n } from "../../lib/i18n/useI18n";

export default function AboutPage({ runtime }) {
  const { t } = useI18n();
  const settings = runtime.menu?.settings || {};
  const { address, phone, instagram, facebook, website, working_hours } = settings;

  return (
    <div className="min-h-screen bg-slate-50 pb-32 font-sans mall-pb-nav">
      <header className="sticky top-0 z-40 flex items-center justify-center border-b border-slate-100 bg-white/95 px-4 py-4 backdrop-blur-md">
        <h1 className="text-base font-extrabold text-slate-900">{t("mall.about.title")}</h1>
      </header>

      <div className="mx-auto max-w-lg">
        <div className="flex flex-col items-center justify-center border-b border-slate-100 bg-white p-6 text-center">
          <div className="mb-4 h-24 w-24 overflow-hidden rounded-full border-4 border-white bg-slate-100 shadow-sm">
            {settings.logo ? (
              <img src={resolveAssetUrl(settings.logo)} className="h-full w-full object-cover" alt="" />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-3xl">🍔</div>
            )}
          </div>
          <h2 className="mb-1 text-xl font-extrabold text-slate-900">{runtime.menu?.name}</h2>
          {settings.description ? (
            <p className="max-w-[280px] text-sm text-slate-500">{settings.description}</p>
          ) : null}
        </div>

        <div className="space-y-4 px-5 py-6">
          <div className="flex items-start gap-4 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand/10 text-brand">
              <MapPin className="h-5 w-5" />
            </div>
            <div>
              <h3 className="mb-1 text-sm font-bold text-slate-900">{t("mall.about.address")}</h3>
              <p className="text-xs leading-relaxed text-slate-600">{address || t("mall.about.unavailable")}</p>
            </div>
          </div>

          <div className="flex items-center gap-4 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand/10 text-brand">
              <Phone className="h-5 w-5" />
            </div>
            <div>
              <h3 className="mb-1 text-sm font-bold text-slate-900">{t("mall.about.phone")}</h3>
              <p className="text-xs leading-relaxed text-slate-600" dir="ltr">
                {phone || t("mall.about.unavailable")}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand/10 text-brand">
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <h3 className="mb-1 text-sm font-bold text-slate-900">{t("mall.about.hours")}</h3>
              <p className="text-xs leading-relaxed text-slate-600">
                {working_hours || t("mall.about.hoursDefault")}
              </p>
            </div>
          </div>

          {(website || facebook || instagram) ? (
            <div className="flex items-center gap-4 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand/10 text-brand">
                <Globe className="h-5 w-5" />
              </div>
              <div>
                <h3 className="mb-1 text-sm font-bold text-slate-900">{t("mall.about.social")}</h3>
                <div className="mt-2 flex gap-3 text-xs font-semibold text-brand">
                  {website ? (
                    <a href={website} target="_blank" rel="noreferrer">
                      {t("mall.about.website")}
                    </a>
                  ) : null}
                  {instagram ? (
                    <a href={`https://instagram.com/${instagram}`} target="_blank" rel="noreferrer">
                      {t("mall.about.instagram")}
                    </a>
                  ) : null}
                  {facebook ? (
                    <a href={facebook} target="_blank" rel="noreferrer">
                      {t("mall.about.facebook")}
                    </a>
                  ) : null}
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
