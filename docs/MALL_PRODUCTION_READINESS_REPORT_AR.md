# تقرير جاهزية إنتاج — تجربة المولات (Tawlah)

**التاريخ:** 23 يونيو 2026  
**النطاق:** المسار الكامل للمول — زائر عام، مالك مول، مطعم داخل المول (tenant)، كاشير، إدارة المنصة، فوترة، API، اختبارات  
**آخر commits ذات صلة:** `7dce3ea` (فوترة مول)، `a12804d` (lint/infra)، `5fcd888` (منيو توصيل)، `624722b` (pivot status)

---

## 1) الحكم التنفيذي

| المعيار | الحالة | ملاحظة |
|---------|--------|--------|
| **بيتا Wave 0 (مول واحد حي)** | **Go مشروط** | يحتاج QA يدوي موقّع + Sentry DSN على Vercel |
| **إطلاق عام (GA) لمنتج المول** | **Not yet** | فجوات i18n/RTL، تغطية E2E لمالك المول، تحقق backend خارج الريبو |
| **درجة الجاهزية الإجمالية** | **7.8 / 10** | فرونت إند مكتمل وظيفياً؛ الثقة في الإنتاج تعتمد على API + QA |

---

## 2) خريطة التجربة — ما يعمل اليوم

### 2.1 الزائر العام (Public)

| المسار | الحالة |
|--------|--------|
| `/mall/{slug}` | بحث، فئات، «مفتوح الآن»، مسافة، عروض مميزة، trending |
| `/mall/{slug}/category/{cat}` | فلترة مطاعم حسب التصنيف |
| `/{menuSlug}?mall={slug}` | منيو أسلوب توصيل، scroll-spy، إضافة سريعة |
| سلة → checkout → تتبع | ملاحظة طلب، Pusher + polling |
| `/mall/order/{tracking_id}` | redirect إلى منيو + `track=` |
| طلباتي (هاتف) | `GET /public/malls/{slug}/orders` |
| QR analytics | `?source=qr` → `postMallEvent` |

**E2E:** `tests/e2e/mall-flow.spec.js` (mock) · `tests/e2e/mall-staging.spec.js` (staging اختياري)

### 2.2 مالك المول (`/mall-dashboard`)

| الصفحة | الحالة |
|--------|--------|
| نظرة عامة + checklist + تنبيهات | جاهز |
| مطاعم (إنشاء، تعليق، تصنيفات، اشتراك) | جاهز |
| تصنيفات / إعلانات / عروض | جاهز (i18n جزئي) |
| تحليلات + CSV | جاهز |
| إعدادات (قالب، لون، شعار) | جاهز |
| QR (مول + مطاعم) | جاهز |
| onboarding (3 خطوات) | جاهز |
| **فوترة** | جاهز — خطط `mall_basic` / `mall_pro` / `mall_enterprise` فقط |

### 2.3 مطعم داخل المول — Tenant

| المسار | الحالة |
|--------|--------|
| `/tenant-dashboard` | تحليلات + AI weekly + سياق المول |
| `/tenant-dashboard/orders` | OrdersWorkspace مشترك |
| كاشير | middleware + layout → **طلبات فقط** |
| بانر `pivot.status` | مزامنة من `GET /menus` |
| فوترة / مظهر | **مقفول** — «الفوترة عبر المول» |

### 2.4 إدارة المنصة والمبيعات

| المسار | الحالة |
|--------|--------|
| `/admin/malls` | إنشاء، تعليق، نقل ملكية |
| `/sales/leads` (mall) | ConvertMallModal + خطط مول |
| `/rep/leads` | **لا يدعم تحويل مول** (فجوة معروفة) |

---

## 3) فجوات ومعوقات — حسب الأولوية

### P0 — قبل بيتا حية

| # | الفجوة | الإجراء |
|---|--------|---------|
| 1 | QA يدوي غير موقّع | تنفيذ `docs/MALL_QA_CHECKLIST_AR.md` على production |
| 2 | Sentry غير مفعّل على Vercel | `NEXT_PUBLIC_SENTRY_DSN` — `DEPLOY_CHECKLIST.md` §2.1 |
| 3 | Backend خارج الريبو | smoke: تعليق مطعم → يختفي من `/mall/{slug}` |
| 4 | CheckoutModal RTL ثابت | **مُصلَح** — `dir` من `useI18n` |

### P1 — قبل GA

| # | الفجوة |
|---|--------|
| 5 | لا مبدّل لغة على صفحة المول الرئيسية |
| 6 | صفحات خطأ المول — **مُحسّنة** عبر `MallPublicErrorState` |
| 7 | i18n ناقص في mall-dashboard (صفحات ثانوية) |
| 8 | E2E مالك المول — **مُضاف** `mall-owner-flow.spec.js` |
| 9 | staging-smoke mall probe — **مُضاف** |
| 10 | قفل template/tenant واجهة فقط — يحتاج تأكيد Laravel |
| 11 | بانر الحالة بدون polling مخصص |

### P2 — مؤجل

قسم «الأكثر طلباً»، شريط لون المول في tenant، handlers صفحة التصنيف، كردي للمول، R2 cutover.

---

## 4) البوابات التقنية

| البوابة | النتيجة |
|---------|---------|
| `npm run lint` | 0 errors |
| `npm run build` | نجح (~97 route) |
| `staging-smoke` | 10/10 + mall probe اختياري |
| E2E mall-flow (mock) | موجود |
| E2E mall-owner (mock) | موجود |
| E2E tenant-dashboard | غير موجود |

---

## 5) توقيع QA

| البيئة | المختبر | التاريخ | النتيجة | ملاحظات |
|--------|---------|---------|---------|---------|
| Production | | | | |
| Staging | | | | |

راجع السيناريوهات الكاملة في [`MALL_QA_CHECKLIST_AR.md`](MALL_QA_CHECKLIST_AR.md).

---

## 6) التوصية النهائية

**يمكن إطلاق بيتا Wave 0** لمول واحد أو اثنين على `tawlah.rest` إذا:

- اكتملت قائمة QA بتوقيع على production
- فُعّل Sentry على Vercel
- تأكد Backend: `pivot.status` في `GET /menus`، إخفاء المعلّق في `GET /public/malls/{slug}`، منع تغيير template لمطاعم المول

**لا يُنصح بـ GA عام** قبل إغلاق فجوات P1 المتبقية (مبدّل لغة المول، i18n mall-dashboard، تأكيد backend).
