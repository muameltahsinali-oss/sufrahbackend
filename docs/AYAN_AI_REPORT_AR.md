# تقرير Ayan AI — الدعم الذكي في Safrah / Tawlah

تاريخ التوثيق: 2026-06-11  
الحالة: منفّذ (MVP+) — جاهز للتجربة والتحسين التدريجي

---

## 1) ما هو Ayan؟

**Ayan (أيان)** هو مساعد دعم ذكي مدمج داخل لوحات تحكم Safrah. يعمل عبر **Google Gemini** ويفهم سياق المستخدم الحقيقي (قوائمه، خطته، إعداداته، دوره) ويجيب بالعربية أو الإنجليزية.

Ayan ليس chatbot عاماً على الموقع العام — بل مخصص لأصحاب المطاعم، الكاشير، مطاعم المول، ومديري المولات **بعد تسجيل الدخول**.

### أين يظهر؟

| الدور | الوصول |
|--------|--------|
| مالك مطعم | `/dashboard/support` + زر عائم في كل صفحات الداشبورد |
| كاشير | نفس المسار (صلاحيات محدودة للإجراءات) |
| مطعم داخل مول (tenant) | `/tenant-dashboard/support` + زر عائم |
| مدير مول | `/mall-dashboard/support` + زر عائم |
| مدير المنصة | `/admin/ayan/*` لإدارة المعرفة والتذاكر والمحادثات |

صفحة الدعم تحتوي 3 تبويبات:
1. **تواصل** — هاتف، إيميل، فورمة تذكرة
2. **Ayan** — شات كامل
3. **FAQ** — مقالات من قاعدة المعرفة

---

## 2) البنية المعمارية

```mermaid
flowchart TB
  subgraph client [المتصفح]
    UI[AyanChatPanel / SupportWorkspace]
    Confirm[AyanActionConfirmModal]
    MenuApi[menuApi — بعد التأكيد]
  end

  subgraph next [Next.js — Vercel]
    ChatRoute["POST /api/ai/ayan/chat"]
    Context[lib/ai/ayan/context.js]
    Tools[lib/ai/ayan/tools.js]
    Execute[lib/ai/ayan/executeAction.js]
  end

  subgraph laravel [Laravel — Railway]
    SupportAPI["/api/support/*"]
    AdminAPI["/api/admin/ayan/*"]
    MenuAPI["/api/menus/*"]
    DB[(support_* tables)]
  end

  subgraph gemini [Google Gemini]
    GC[generateContent + function calling]
  end

  UI --> ChatRoute
  ChatRoute --> Context
  Context --> SupportAPI
  Context --> MenuAPI
  ChatRoute --> GC
  ChatRoute --> Tools
  Tools -->|proposed_action| Confirm
  Confirm --> Execute
  Execute --> MenuAPI
  ChatRoute --> SupportAPI
  SupportAPI --> DB
  AdminAPI --> DB
```

### مبدأ التصميم الأساسي

1. **السياق يُبنى على السيرفر** — العميل لا يرسل بيانات القائمة كاملة؛ الـ API يجلبها من Laravel بتوكن المستخدم.
2. **القراءة vs التعديل** — أدوات القراءة تُنفَّذ فوراً داخل حلقة Gemini؛ أدوات التعديل تُرجع `proposed_action` فقط.
3. **التأكيد الإلزامي** — لا يُطبَّق أي تغيير على القائمة إلا بعد ضغط المستخدم «تأكيد» في modal.
4. **الصلاحيات مزدوجة** — فلترة في Next.js (أي أدوات تُعرض) + Laravel middleware عند التنفيذ الفعلي.

---

## 3) مسار رسالة واحدة (بالتفصيل)

```
المستخدم يكتب رسالة
    ↓
AyanChatPanel → supportApi.sendAyanMessage()
    ↓
POST /api/ai/ayan/chat (Next.js)
    ├─ verifyBearerFromRequest → Laravel /auth/me
    ├─ rate limit (30 رسالة/ساعة/مستخدم)
    ├─ buildAyanContext() → جلب قوائم، قائمة نشطة، أصناف، إعدادات
    ├─ fetchKnowledgeForPrompt() → مقالات FAQ المنشورة
    ├─ buildAyanSystemPrompt() → تعليمات + سياق JSON + معرفة
    └─ Gemini generateContent + tools
            ├─ أداة قراءة → نتيجة تُعاد لـ Gemini → رد نصي
            └─ أداة تعديل → proposed_action → واجهة التأكيد
    ↓
حفظ الرسائل في support_chat_messages (اختياري إن وُجد sessionId)
    ↓
الرد يظهر في الشات
```

عند التأكيد:

```
AyanActionConfirmModal → executeAyanAction()
    ├─ update_item → menuApi.updateItem()
    ├─ toggle_accepting_orders → menuApi.updateMenu({ settings })
    └─ change_template → menuApi.updateMenu({ template }) + فحص Pro
```

---

## 4) سياق المستخدم (Context)

الملف: `lib/ai/ayan/context.js`

يُبنى snapshot مضغوط حسب `audience`:

| audience | ما يُضمَّن |
|----------|------------|
| `owner` | كل القوائم، القائمة النشطة، عينة 30 صنف، 20 تصنيف، إعدادات ملخصة، الخطة |
| `cashier` | نفس البنية لكن بدون billing؛ `can_change_template = false` |
| `tenant` | قائمة المول؛ `can_change_template = false` (قالب مقفول) |
| `mall` | إعدادات المول، عدد المطاعم من overview |

حقول الصلاحيات في السياق:

```json
{
  "can_change_template": true/false,
  "can_manage_billing": true/false,
  "can_edit_items": true/false,
  "can_toggle_orders": true/false
}
```

هذه الصلاحيات تحدد **أي أدوات Gemini تُعرَّض أصلاً** في `toolDefinitions.js`.

---

## 5) أدوات Gemini (Function Calling)

| الأداة | النوع | من يستخدمها | ماذا تفعل |
|--------|-------|-------------|-----------|
| `get_menu_summary` | قراءة | الكل | ملخص القائمة النشطة من السياق |
| `list_platform_features` | قراءة | الكل | مقالات المعرفة حسب topic |
| `update_item` | تعديل | owner, cashier*, tenant | اقتراح تغيير اسم/سعر/توفر صنف |
| `toggle_accepting_orders` | تعديل | owner, tenant | فتح/إغلاق استقبال الطلبات |
| `change_template` | تعديل | owner فقط (ليس tenant) | اقتراح تغيير قالب |

\*الكاشير: Laravel `menu.access` يقيّد التنفيذ على القوائم المعيّنة فقط.

### نافذة التأكيد

`AyanActionConfirmModal` يعرض:
- نوع الإجراء
- قيم **قبل → بعد** (السعر، القالب، حالة الطلبات…)
- زر تأكيد / إلغاء

---

## 6) قاعدة المعرفة (Knowledge Base)

### للمستخدم
- `GET /api/support/knowledge?audience=&locale=` — تغذي تبويب FAQ وحقن الـ system prompt
- مقالات مُصفّاة حسب `audiences[]` و `locale`

### للأدمن
- `/admin/ayan/knowledge` — CRUD كامل
- حقول: `title`, `body`, `tags`, `audiences`, `locale`, `is_published`, `sort_order`

**بذور افتراضية** في migration: مقالات QR بالعربي والإنجليزي + مقال إدارة مول.

### تعليمات إضافية لـ Ayan
- `platform_support_settings.ayan_system_prompt_extra`
- تُعدَّل من `/admin/ayan/settings`
- تُقرأ عبر `/api/support/settings` وتُحقن في الـ prompt

---

## 7) التذاكر والدعم البشري

Ayan يكمّل — لا يستبدل — الدعم البشري:

| المكوّن | الوظيفة |
|---------|---------|
| فورمة في SupportWorkspace | `POST /api/support/tickets` |
| إيميل فوري | `SupportTicketCreatedMail` → `email_notify_to` |
| أولوية Pro | تذاكر المستخدمين Pro تُحفظ بـ `priority: high` |
| مراجعة الأدمن | `/admin/ayan/tickets` — تغيير حالة + رد |

---

## 8) تخزين المحادثات

| الجدول | الغرض |
|--------|-------|
| `support_chat_sessions` | جلسة لكل مستخدم (audience, menu_id, locale) |
| `support_chat_messages` | رسائل user/assistant + metadata (مثل proposed_action) |

الأدمن يراجع من `/admin/ayan/conversations` — للجودة والتدقيق، بدون تعديل.

---

## 9) الأمان وحدود الاستخدام

| الآلية | التفاصيل |
|--------|----------|
| المصادقة | Bearer token → Laravel `/auth/me` |
| الأدوار المسموحة | owner, cashier, mall_owner, platform_admin, sales_rep, sales_manager |
| Rate limit | 30 رسالة/ساعة/مستخدم + 60/ساعة/IP |
| النموذج | `gemini-2.5-flash` (افتراضي) |
| Temperature | 0.4 — أقل إبداعاً، أكثر دقة |
| لا تنفيذ صامت | كل mutation يمر بـ modal |
| Laravel | `menu.access`, `MenuTemplatePolicy`, plan checks |

---

## 10) متغيرات البيئة

### Vercel (Frontend / Next.js API)

```env
GEMINI_API_KEY=...
GEMINI_MODEL=gemini-2.5-flash          # اختياري
GEMINI_BASE_URL=https://generativelanguage.googleapis.com/v1beta
NEXT_PUBLIC_API_BASE_URL=https://api.tawlah.rest/api
```

### Railway (Backend)

```env
# للإيميل عند إنشاء تذكرة
MAIL_MAILER=...
MAIL_HOST=...
MAIL_USERNAME=...
MAIL_PASSWORD=...
MAIL_FROM_ADDRESS=support@safrah.app

# بعد النشر — migration
php artisan migrate
```

---

## 11) خريطة الملفات

### Frontend

```
app/api/ai/ayan/chat/route.js       ← نقطة دخول Gemini
app/dashboard/support/page.jsx
app/tenant-dashboard/support/page.jsx
app/mall-dashboard/support/page.jsx
app/admin/ayan/{knowledge,settings,tickets,conversations}/

components/support/
  SupportWorkspace.jsx              ← صفحة الدعم الكاملة
  AyanChatPanel.jsx                 ← واجهة الشات
  AyanFloatingButton.jsx            ← الزر العائم
  AyanActionConfirmModal.jsx        ← تأكيد الإجراءات

lib/ai/ayan/
  context.js                        ← بناء السياق
  knowledge.js                      ← جلب المعرفة
  prompts.js                        ← system prompt
  toolDefinitions.js                ← تعريف أدوات Gemini
  tools.js                          ← معالجة tool calls
  executeAction.js                  ← تنفيذ بعد التأكيد

features/support/support.api.js
features/admin/ayan.api.js
```

### Backend

```
app/Http/Controllers/Api/Support/SupportController.php
app/Http/Controllers/Api/Support/SupportChatController.php
app/Http/Controllers/Api/Admin/AdminAyanController.php
app/Mail/SupportTicketCreatedMail.php
app/Models/Support*.php
app/Models/PlatformSupportSetting.php
database/migrations/2026_06_11_100000_create_support_tables.php
```

---

## 12) ما الذي يعمل جيداً اليوم؟

- إجابات مرتبطة بسياق حقيقي (اسم المستخدم، عدد القوائم، الخطة)
- FAQ قابلة للإدارة بدون deploy
- مسار آمن للتعديلات (اقتراح → معاينة → تأكيد → API)
- دعم متعدد الأدوار من واجهة واحدة (`audience` prop)
- تكامل مع نظام الدعم البشري (تذاكر + إيميل)
- مراجعة محادثات للأدمن

---

## 13) القيود الحالية (صريحة)

| القيد | التأثير |
|-------|---------|
| **RAG بسيط** | كل مقالات locale تُحقن في الـ prompt (حتى 12)، بدون بحث دلالي |
| **عينة أصناف فقط** | 30 صنف في السياق — قوائم كبيرة قد لا يجد Ayan صنفاً بالاسم |
| **لا streaming** | المستخدم ينتظر الرد كاملاً |
| **لا ربط تذكرة بالشات** | زر «تحويل لموظف» غير منفّذ بعد |
| **اقتراحات ثابتة** | Quick prompts عامة، ليست حسب الصفحة الحالية |
| **إجراءات محدودة** | 3 أنواع تعديل فقط — لا bulk، لا حذف، لا إنشاء أصناف |
| **rate limit في الذاكرة** | per-instance على Vercel — ليس Redis موحّد |
| **لا تقييم ردود** | لا thumbs up/down لتحسين الجودة |
| **الكاشير + المول** | سياق أقل ثراءً من مالك مطعم مستقل |

---

## 14) كيف نجعله مفيداً فعلاً — خارطة تحسين مقترحة

### المرحلة A — سريعة (1–2 أسبوع) — أعلى عائد

#### 1. اقتراحات ذكية حسب السياق
بدل prompts ثابتة، اربطها بالصفحة:
- في `/dashboard/orders` → «كيف أغيّر حالة طلب؟»
- في `/dashboard/billing` → «ما الفرق بين Free و Pro؟»
- قائمة مغلقة → «لماذا قائمتي تظهر مغلقة؟»

**الملف:** `AyanChatPanel.jsx` — تمرير `pathname` + `activeMenu` state.

#### 2. ربط الشات بالتذكرة البشرية
زر **«تحدث مع فريق الدعم»** ينشئ تذكرة تلقائياً مع:
- آخر 10 رسائل
- `audience`, `menu_id`, `plan`
- موضوع مُولَّد من Gemini بجملة واحدة

يحل مشكلة: Ayan لا يعرف → المستخدم لا يضيع.

#### 3. توسيع قاعدة المعرفة بمحتوى عملي
أضف مقالات **خطوة بخطوة** (ليس نظرياً):
- «أول 15 دقيقة بعد التسجيل»
- «إعداد واتساب للطلبات»
- «فرق بين تبويب المحتوى والمحرر البصري»
- «مطعم مول: ما الذي لا أستطيع تغييره؟»

مع **screenshots أو روابط داخلية** في `body` (مثلاً: اذهب إلى `/dashboard/menu/qr`).

#### 4. بحث أصناف عند الطلب
أداة جديدة `search_items(query)` تجلب من API كل الأصناف المطابقة — بدل الاعتماد على العينة الـ 30.

---

### المرحلة B — متوسطة (2–4 أسابيع)

#### 5. RAG حقيقي
- تخزين embeddings للمقالات (pgvector أو خدمة بسيطة)
- عند كل سؤال: استرجاع Top 5 مقاطع الأكثر صلة فقط
- يقلل التكلفة ويقلل «هلوسة» Gemini

#### 6. إجراءات أكثر فائدة يومياً
| إجراء | لماذا مهم |
|-------|-----------|
| `bulk_update_prices` (+10%) | طلب شائع من أصحاب المطاعم |
| `create_item` | إضافة صنف سريع من الشات |
| `hide_category` / `show_category` | موسمي |
| `open_menu_preview_link` | يرسل رابط المعاينة — قراءة فقط |
| `explain_analytics_summary` | يجلب `ai-insights` الموجود أصلاً |

كلها بنفس نمط: **اقتراح → تأكيد → menuApi**.

#### 7. Streaming للردود
`generateContent` مع stream يحسّن الإحساس بالسرعة — خاصة على الجوال.

#### 8. تقييم الردود + لوحة جودة
- 👍 / 👎 على كل رد
- في الأدمن: مقالات بأكثر أسئلة فاشلة → أولوية تحديث KB

---

### المرحلة C — متقدمة (شهر+)

#### 9. Ayan كـ «مرشد onboarding»
إذا `menus.length === 0` أو لا أصناف:
- يقود المستخدم خطوة بخطوة (إنشاء قائمة → إضافة 3 أصناف → مشاركة QR)
- يكمل ما بدأه `OnboardingTour` لكن بمحادثة تفاعلية

#### 10. Proactive insights (بدون ما يسأل المستخدم)
إشعار أسبوعي داخل الداشبورد:
> «لاحظت انخفاض الطلبات 20% — تريد أقترح عروض؟»

يعتمد على `getAiInsights` الموجود مسبقاً.

#### 11. دعم صوتي (اختياري)
إعادة استخدام `VoiceMenuInputPanel` pattern — transcript → Ayan بدل parse menu.

#### 12. Rate limit موحّد + مراقبة تكلفة
- Redis على Railway/Vercel KV
- dashboard أدمن: تكلفة Gemini / مستخدم / يوم

---

## 15) مؤشرات نجاح (KPIs) — كيف نعرف أنه «مفيد فعلاً»

| المؤشر | هدف واقعي (90 يوم) |
|--------|---------------------|
| نسبة جلسات تنتهي بدون تذكرة بشرية | > 60% |
| متوسط رسائل حتى الحل | < 4 |
| نسبة إجراءات مؤكدة vs مقترحة | > 40% (يعني المستخدم يثق) |
| 👎 على الردود | < 15% |
| وقت أول رد على التذكرة (Pro) | < 4 ساعات عمل |

---

## 16) قائمة تحقق للتشغيل بعد النشر

- [ ] `GEMINI_API_KEY` على Vercel
- [ ] `php artisan migrate` على Railway
- [ ] ضبط `MAIL_*` + اختبار تذكرة → وصول إيميل
- [ ] تحديث `support_phone` / `support_email` من `/admin/ayan/settings`
- [ ] إضافة 10+ مقالات معرفة عملية بالعربي
- [ ] تجربة: «غيّر سعر X» → تأكيد → تحقق في القائمة
- [ ] تجربة كاشير: تأكد أن تغيير القالب مرفوض
- [ ] تجربة tenant مول: تأكد قفل القالب

---

## 17) خلاصة

Ayan اليوم **أساس صحيح**: سياق حقيقي، صلاحيات، تأكيد قبل التعديل، دعم بشري موازٍ، وإدارة معرفة من الأدمن.

لجعله **مفيداً فعلاً** وليس «شات جميل»، الأولوية هي:
1. محتوى معرفة عملي غني
2. اقتراحات وإجابات مرتبطة بالصفحة والحالة
3. بحث أصناف + إجراءات يومية (أسعار، إضافة صنف)
4. تصعيد سلس للدعم البشري
5. قياس الجودة والتحسين المستمر

---

*للأسئلة التقنية أو توسيع الإجراءات، راجع الملفات في `lib/ai/ayan/` و `app/api/ai/ayan/chat/route.js`.*
