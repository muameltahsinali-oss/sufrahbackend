# Sufrah — Appearance Report

> تاريخ: 2026-04-09

## 1) الهدف (Product Goal)
صفحة **Appearance** هدفها تبسيط Branding للمنيو:
- تغيير اللون الرئيسي
- رفع Logo / Cover كصور حقيقية (Uploads)
- حفظها في `menu.settings` حتى تنعكس على الـ Public Menu

---

## 2) المسار (Route) والملف
- Dashboard: `/dashboard/menu/appearance`
- الملف:
  - `app/dashboard/menu/appearance/page.jsx`

---

## 3) Settings Storage (menu.settings)
القيم التي يتم حفظها:
- `settings.primaryColor`: لون رئيسي
- `settings.logo`: URL لصورة اللوغو
- `settings.cover`: URL لصورة الغلاف

هذه القيم تقرأها الـ templates عبر `settings` (في `MenuRenderer` → `themeStyleFromSettings`).

---

## 4) API Calls
### 4.1 Load
- `GET /api/menus/{menuId}`
  - جلب `menu.settings`

### 4.2 Save
- `PUT /api/menus/{menuId}`
  - body:
    - `{ settings: { primaryColor, logo, cover } }`

### 4.3 Upload Image (Real Upload)
- `POST /api/menus/{menuId}/uploads`
  - `FormData`:
    - `kind`: `logo` أو `cover`
    - `file`: image
  - Response:
    - `data.url` (public URL)

---

## 5) UX Behavior
- عند اختيار ملف:
  - يتم رفع الصورة إلى الباكند
  - يتم تحديث state (`logo` أو `cover`) مباشرة
  - يظهر Toast “Uploaded”
- عند الضغط على Save:
  - يتم تثبيت القيم داخل `menu.settings`
  - يظهر Toast “Saved”

---

## 6) Fixes مهمة مرتبطة بالصور (لماذا “تم الرفع” لكن لا تظهر)
### 6.1 توحيد API Base
كان هناك تكرار لـ `getApiBase()` في أكثر من ملف بدون ضمان `/api`.
تم توحيد المصدر إلى:
- `lib/apiBase.js` (يضمن `/api`)

وتم تحديث ملفات مثل:
- `app/dashboard/menu/appearance/page.jsx`
- `app/dashboard/layout.jsx`
- `store/menuStore.js`

### 6.2 ضبط APP_URL (Backend)
روابط الصور الناتجة من Laravel تعتمد `APP_URL`.
إذا كان `APP_URL` بدون port (مثل `http://localhost`) فسيتم توليد روابط لا تعمل (عادة port 80).

تم تعديل:
- `backend/.env`
  - `APP_URL=http://127.0.0.1:8000`

ملاحظة: بعد تعديل `.env` يجب Restart للسيرفر:
- إيقاف `php artisan serve`
- ثم تشغيله من جديد

---

## 7) ملاحظات هندسية (Engineering Notes)
- التخزين يتم ضمن `Storage::disk('public')->url(...)` في Laravel
- يجب وجود:
  - `backend/public/storage` (storage link)
- وعند استخدام `php artisan serve`، الصور يجب أن تُخدم من:
  - `/storage/...`

---

## 8) Improvements مقترحة (Optional)
- Auto-save بعد الرفع (بدون زر Save)
- Preview يعرض logo/cover فوراً بشكل مطابق للـ public hero
- إضافة crop/resize للـ cover
- إضافة validation أوضح للأبعاد المقترحة

