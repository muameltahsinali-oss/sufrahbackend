"use client";

import { MapPin, Phone, Clock, Globe } from "lucide-react";
import { resolveAssetUrl } from "../../lib/api/assetUrl";

export default function AboutPage({ runtime }) {
  const settings = runtime.menu?.settings || {};
  const { address, phone, instagram, facebook, website, working_hours } = settings;

  return (
    <div className="min-h-screen bg-[#F9FAFB] pb-32 font-sans" dir="rtl">
        <header className="sticky top-0 z-40 bg-white px-4 py-4 flex items-center justify-center border-b border-slate-100">
            <h1 className="text-base font-extrabold text-slate-900">حول المطعم</h1>
        </header>

        <div className="max-w-md mx-auto">
            {/* Header / Logo */}
            <div className="bg-white p-6 border-b border-slate-100 flex flex-col items-center justify-center text-center">
                <div className="w-24 h-24 rounded-full bg-slate-100 mb-4 overflow-hidden border-4 border-white shadow-sm">
                    {settings.logo ? (
                        <img src={resolveAssetUrl(settings.logo)} className="w-full h-full object-cover" alt="" />
                    ) : (
                        <div className="w-full h-full flex items-center justify-center text-3xl">🍔</div>
                    )}
                </div>
                <h2 className="text-xl font-extrabold text-slate-900 mb-1">{runtime.menu?.name}</h2>
                {settings.description && (
                    <p className="text-sm text-slate-500 max-w-[280px]">{settings.description}</p>
                )}
            </div>

            {/* Info Cards */}
            <div className="px-5 py-6 space-y-4">
                <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 flex items-start gap-4">
                    <div className="w-10 h-10 rounded-full bg-[#00A082]/10 flex items-center justify-center text-[#00A082] shrink-0">
                        <MapPin className="w-5 h-5" />
                    </div>
                    <div>
                        <h3 className="text-sm font-bold text-slate-900 mb-1">العنوان</h3>
                        <p className="text-xs text-slate-600 leading-relaxed">{address || "غير متوفر"}</p>
                    </div>
                </div>

                <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-[#00A082]/10 flex items-center justify-center text-[#00A082] shrink-0">
                        <Phone className="w-5 h-5" />
                    </div>
                    <div>
                        <h3 className="text-sm font-bold text-slate-900 mb-1">رقم الهاتف</h3>
                        <p className="text-xs text-slate-600 leading-relaxed" dir="ltr">{phone || "غير متوفر"}</p>
                    </div>
                </div>

                <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 flex items-start gap-4">
                    <div className="w-10 h-10 rounded-full bg-[#00A082]/10 flex items-center justify-center text-[#00A082] shrink-0">
                        <Clock className="w-5 h-5" />
                    </div>
                    <div>
                        <h3 className="text-sm font-bold text-slate-900 mb-1">أوقات العمل</h3>
                        <p className="text-xs text-slate-600 leading-relaxed">{working_hours || "مفتوح يومياً"}</p>
                    </div>
                </div>

                {(website || facebook || instagram) && (
                    <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-[#00A082]/10 flex items-center justify-center text-[#00A082] shrink-0">
                            <Globe className="w-5 h-5" />
                        </div>
                        <div>
                            <h3 className="text-sm font-bold text-slate-900 mb-1">روابط التواصل</h3>
                            <div className="flex gap-3 text-xs text-[#00A082] font-semibold mt-2">
                                {website && <a href={website} target="_blank" rel="noreferrer">الموقع</a>}
                                {instagram && <a href={`https://instagram.com/${instagram}`} target="_blank" rel="noreferrer">انستقرام</a>}
                                {facebook && <a href={facebook} target="_blank" rel="noreferrer">فيسبوك</a>}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    </div>
  );
}
