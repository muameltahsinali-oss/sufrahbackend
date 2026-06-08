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
      template: "mall-browse",
      theme_color: "#00A082"
    }
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);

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
              template: res.mall.settings?.template || "mall-browse",
              theme_color: res.mall.settings?.theme_color || "#00A082"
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

  const handleColorChange = (e) => {
    const { value } = e.target;
    setMall(prev => ({
      ...prev,
      settings: {
        ...prev.settings,
        theme_color: value
      }
    }));
  };

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingLogo(true);
    setErrorMsg("");
    try {
      const formData = new FormData();
      formData.append("kind", "logo");
      formData.append("file", file);
      
      const res = await menuApi.uploadMallAsset(formData);
      if (res?.url) {
        setMall(prev => ({
          ...prev,
          logo: res.url
        }));
      }
    } catch (err) {
      console.error(err);
      setErrorMsg(err?.message || "فشل رفع الشعار.");
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleCoverUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingCover(true);
    setErrorMsg("");
    try {
      const formData = new FormData();
      formData.append("kind", "cover");
      formData.append("file", file);
      
      const res = await menuApi.uploadMallAsset(formData);
      if (res?.url) {
        setMall(prev => ({
          ...prev,
          cover_image: res.url
        }));
      }
    } catch (err) {
      console.error(err);
      setErrorMsg(err?.message || "فشل رفع صورة الغلاف.");
    } finally {
      setUploadingCover(false);
    }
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
          {/* Logo Upload */}
          <div className="flex flex-col">
            <label className="block text-xs font-semibold uppercase tracking-wider text-graphite mb-2">
              شعار المول (Logo)
            </label>
            <div className="flex items-center gap-4 p-4 border border-black/8 rounded-xl bg-slate-50">
              <div className="relative w-16 h-16 rounded-full border border-black/12 bg-white flex items-center justify-center overflow-hidden shrink-0 shadow-sm">
                {mall.logo ? (
                  <img src={mall.logo} alt="Logo" className="w-full h-full object-contain" />
                ) : (
                  <span className="text-2xl">🏪</span>
                )}
                {uploadingLogo && (
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  </div>
                )}
              </div>
              <div className="flex-1">
                <input
                  type="file"
                  id="logo-upload-input"
                  accept="image/*"
                  onChange={handleLogoUpload}
                  className="hidden"
                  disabled={uploadingLogo}
                />
                <button
                  type="button"
                  onClick={() => document.getElementById("logo-upload-input").click()}
                  disabled={uploadingLogo}
                  className="px-4 py-2 text-xs font-bold bg-white border border-black/12 hover:bg-slate-100 rounded-lg shadow-sm transition active:scale-[0.98] disabled:opacity-50 hover:cursor-pointer"
                >
                  {uploadingLogo ? "جاري الرفع..." : "اختر صورة الشعار"}
                </button>
                <p className="mt-1.5 text-[10px] text-graphite">صيغة PNG, JPG, WEBP. الحد الأقصى 10MB.</p>
              </div>
            </div>
          </div>

          {/* Cover Upload */}
          <div className="flex flex-col">
            <label className="block text-xs font-semibold uppercase tracking-wider text-graphite mb-2">
              صورة الغلاف (Cover Image)
            </label>
            <div className="flex items-center gap-4 p-4 border border-black/8 rounded-xl bg-slate-50">
              <div className="relative w-24 h-16 rounded-xl border border-black/12 bg-white flex items-center justify-center overflow-hidden shrink-0 shadow-sm">
                {mall.cover_image ? (
                  <img src={mall.cover_image} alt="Cover" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-xl">🖼️</span>
                )}
                {uploadingCover && (
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  </div>
                )}
              </div>
              <div className="flex-1">
                <input
                  type="file"
                  id="cover-upload-input"
                  accept="image/*"
                  onChange={handleCoverUpload}
                  className="hidden"
                  disabled={uploadingCover}
                />
                <button
                  type="button"
                  onClick={() => document.getElementById("cover-upload-input").click()}
                  disabled={uploadingCover}
                  className="px-4 py-2 text-xs font-bold bg-white border border-black/12 hover:bg-slate-100 rounded-lg shadow-sm transition active:scale-[0.98] disabled:opacity-50 hover:cursor-pointer"
                >
                  {uploadingCover ? "جاري الرفع..." : "اختر صورة الغلاف"}
                </button>
                <p className="mt-1.5 text-[10px] text-graphite">صيغة PNG, JPG, WEBP. الحد الأقصى 10MB.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Theme Color Picker */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-graphite mb-2">
            اللون الرئيسي للمول (Theme Color)
          </label>
          <div className="flex gap-3 items-center max-w-sm">
            <input
              type="color"
              value={mall.settings?.theme_color || "#00A082"}
              onChange={handleColorChange}
              className="h-11 w-14 cursor-pointer rounded-xl border border-black/12 bg-white p-1 outline-none transition focus:border-brand"
            />
            <input
              type="text"
              value={mall.settings?.theme_color || "#00A082"}
              onChange={handleColorChange}
              placeholder="#00A082"
              className="flex-1 rounded-xl border border-black/12 px-4 py-2.5 text-sm font-mono outline-none transition focus:border-brand focus:ring-1 focus:ring-brand"
              dir="ltr"
            />
          </div>
          <p className="mt-1.5 text-xs text-graphite">
            يُطبّق هذا اللون كلون رئيسي لجميع الأزرار، الروابط، وعناصر التحكم عبر صفحات المول والمطاعم التابعة له.
          </p>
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
