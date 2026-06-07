"use client";

import { useEffect, useState } from "react";
import { menuApi } from "../../../features/menu/menu.api";

export default function MallSettingsPage() {
  const [mall, setMall] = useState({
    name: "",
    slug: "",
    description: "",
    logo: "",
    cover_image: "",
    settings: {
      template: "mall-browse"
    }
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    menuApi.getMallSettings()
      .then(res => {
        if (res?.mall) {
          setMall({
            name: res.mall.name || "",
            slug: res.mall.slug || "",
            description: res.mall.description || "",
            logo: res.mall.logo || "",
            cover_image: res.mall.cover_image || "",
            settings: {
              template: res.mall.settings?.template || "mall-browse"
            }
          });
        }
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setErrorMsg(err?.message || "فشل تحميل إعدادات المول.");
        setLoading(false);
      });
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setMall(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleTemplateChange = (e) => {
    const { value } = e.target;
    setMall(prev => ({
      ...prev,
      settings: {
        ...prev.settings,
        template: value
      }
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg("");
    setErrorMsg("");

    menuApi.updateMallSettings(mall)
      .then(() => {
        setSuccessMsg("تم حفظ الإعدادات بنجاح.");
        setSaving(false);
        setTimeout(() => setSuccessMsg(""), 3000);
      })
      .catch(err => {
        console.error(err);
        setErrorMsg(err?.message || "حدث خطأ أثناء حفظ الإعدادات.");
        setSaving(false);
      });
  };

  if (loading) {
    return (
      <div className="space-y-6 max-w-3xl">
        <div className="h-8 w-48 animate-pulse rounded-xl bg-black/5" />
        <div className="h-96 animate-pulse rounded-2xl bg-black/5" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl space-y-6" dir="rtl">
      <div>
        <h1 className="text-2xl font-bold text-ink">إعدادات المول</h1>
        <p className="mt-1 text-sm text-graphite">
          إدارة الملف التعريفي للمول، الرابط المخصص، واختيار القالب.
        </p>
      </div>

      {successMsg && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 flex items-center gap-2">
          <span>✓</span> {successMsg}
        </div>
      )}

      {errorMsg && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 flex items-center gap-2">
          <span>⚠️</span> {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="rounded-2xl border border-black/8 bg-white p-6 shadow-sm space-y-6">
        {/* Name */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-graphite mb-2">
            اسم المول *
          </label>
          <input
            type="text"
            name="name"
            required
            value={mall.name}
            onChange={handleChange}
            placeholder="مثال: مول الجادرية"
            className="w-full rounded-xl border border-black/12 px-4 py-2.5 text-sm outline-none transition focus:border-brand focus:ring-1 focus:ring-brand"
          />
        </div>

        {/* Slug */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-graphite mb-2">
            الرابط المخصص للمول (Slug) *
          </label>
          <div className="flex rounded-xl border border-black/12 overflow-hidden bg-slate-50 focus-within:border-brand focus-within:ring-1 focus-within:ring-brand">
            <span className="bg-black/5 px-4 py-2.5 text-sm text-graphite border-l border-black/8 select-none" dir="ltr">
              tawlah.rest/mall/
            </span>
            <input
              type="text"
              name="slug"
              required
              value={mall.slug}
              onChange={handleChange}
              placeholder="al-jadryah"
              className="flex-1 bg-transparent px-4 py-2.5 text-sm outline-none"
              dir="ltr"
            />
          </div>
          <p className="mt-1.5 text-xs text-graphite">
            سيؤدي تغيير هذا إلى تحديث عنوان URL ورمز الاستجابة السريعة (QR Code).
          </p>
        </div>

        {/* Description */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-graphite mb-2">
            الوصف
          </label>
          <textarea
            name="description"
            rows="3"
            value={mall.description}
            onChange={handleChange}
            placeholder="اكتب وصفاً قصيراً يعبر عن المول والمطاعم المتوفرة فيه..."
            className="w-full rounded-xl border border-black/12 px-4 py-2.5 text-sm outline-none transition focus:border-brand focus:ring-1 focus:ring-brand resize-none"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Logo */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-graphite mb-2">
              رابط الشعار (Logo URL)
            </label>
            <input
              type="text"
              name="logo"
              value={mall.logo}
              onChange={handleChange}
              placeholder="https://example.com/logo.png"
              className="w-full rounded-xl border border-black/12 px-4 py-2.5 text-sm outline-none transition focus:border-brand focus:ring-1 focus:ring-brand"
              dir="ltr"
            />
          </div>

          {/* Cover */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-graphite mb-2">
              رابط غلاف المول (Cover Image URL)
            </label>
            <input
              type="text"
              name="cover_image"
              value={mall.cover_image}
              onChange={handleChange}
              placeholder="https://example.com/cover.png"
              className="w-full rounded-xl border border-black/12 px-4 py-2.5 text-sm outline-none transition focus:border-brand focus:ring-1 focus:ring-brand"
              dir="ltr"
            />
          </div>
        </div>

        {/* Template Selector */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-graphite mb-2">
            قالب تصفح مطاعم المول
          </label>
          <select
            value={mall.settings?.template}
            onChange={handleTemplateChange}
            className="w-full rounded-xl border border-black/12 px-4 py-2.5 text-sm outline-none bg-white transition focus:border-brand focus:ring-1 focus:ring-brand"
          >
            <option value="mall-browse">قالب تصفح مطاعم المول الافتراضي (mall-browse)</option>
            <option value="mall-list">قالب القائمة المبسطة (mall-list)</option>
          </select>
          <p className="mt-1.5 text-xs text-graphite">
            يطبق هذا القالب تلقائياً على تجربة العرض لجميع المطاعم التابعة للمول.
          </p>
        </div>

        {/* Action Button */}
        <div className="pt-2 flex justify-start">
          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-brand py-2.5 px-6 text-sm font-semibold text-white transition-all hover:bg-brand/90 active:scale-[0.98] cursor-pointer disabled:opacity-50"
          >
            {saving ? "جاري الحفظ..." : "حفظ التغييرات"}
          </button>
        </div>
      </form>
    </div>
  );
}
