# Ayan (أيان) — البنية والتدفقات الكاملة

تاريخ التوثيق: 2026-06-24  
الحالة: منفّذ — Ayan v2 (Fast Path + Gemini + Menu Wizard)

---

## 1. ما هو أيان؟

**Ayan (أيان)** هو مساعد تشغيلي ذكي مدمج داخل لوحات تحكم Tawlah / Safrah. يفهم سياق المستخدم الحقيقي (قوائمه، خطته، إعداداته، دوره، الصفحة الحالية) ويجيب بالعربية أو الإنجليزية.

أيان **ليس** chatbot عاماً على الموقع العام — بل مخصص للمستخدمين المسجّلين داخل لوحات التحكم.

### أين يظهر؟

| الدور | المسار | الواجهة |
|--------|--------|---------|
| مالك مطعم (`owner`) | `/dashboard/support` | زر عائم في كل صفحات الداشبورد + تبويب Ayan في صفحة الدعم |
| كاشير (`cashier`) | `/dashboard/support` | نفس الوصول (صلاحيات محدودة للإجراءات) |
| مطعم داخل مول (`tenant`) | `/tenant-dashboard/support` | زر عائم (مخفي للكاشير) |
| مدير مول (`mall_owner`) | `/mall-dashboard/support` | زر عائم (مخفي في صفحات الإعدادات) |
| مدير المنصة | `/admin/ayan/*` | إدارة المعرفة والتذاكر والمحادثات (بدون شات) |

صفحة الدعم (`SupportWorkspace`) تحتوي 3 تبويبات:

1. **تواصل** — هاتف، إيميل، فورمة تذكرة
2. **Ayan** — شات كامل
3. **FAQ** — مقالات من قاعدة المعرفة

---

## 2. نظرة معمارية عامة

النظام موزّع على ثلاث طبقات: **المتصفح** (React)، **Next.js API** (أوركستراية + Gemini)، **Laravel API** (تخزين + صلاحيات + بيانات القوائم).

```mermaid
flowchart TB
  subgraph client [المتصفح]
    FloatBtn[AyanFloatingButton]
    Panel[AyanChatPanel]
    Confirm[AyanActionConfirmModal]
    WizardUI[AyanWizardUI]
    Exec[executeAyanAction]
    MenuApi[menuApi]
  end

  subgraph next [Next.js API Routes]
    ChatRoute["POST /api/ai/ayan/chat"]
    HandoffRoute["POST /api/ai/ayan/handoff"]
    KbRoute["POST /api/ai/ayan/knowledge-candidate"]
    PreviewRoute["GET /api/ai/ayan/template-preview"]
  end

  subgraph core [lib/ai/ayan]
    Orch[orchestrator]
    Router[router/intents]
    Ctx[context]
    Prompts[prompts]
    Tools[tools]
  end

  subgraph laravel [Laravel API]
    SupportAPI["/support/*"]
    AdminAPI["/admin/ayan/*"]
    MenuAPI["/menus/*"]
    DB[(support_* tables)]
  end

  subgraph gemini [Google Gemini]
    GC[generateContent + function calling]
  end

  FloatBtn --> Panel
  Panel --> ChatRoute
  ChatRoute --> Orch
  ChatRoute --> Ctx
  ChatRoute --> Prompts
  ChatRoute --> GC
  ChatRoute --> Tools
  Orch --> Router
  Ctx --> SupportAPI
  Ctx --> MenuAPI
  Tools -->|proposed_action| Confirm
  Confirm --> Exec
  Exec --> MenuAPI
  Panel --> HandoffRoute
  HandoffRoute --> SupportAPI
  ChatRoute --> SupportAPI
  SupportAPI --> DB
  AdminAPI --> DB
```

### مبادئ التصميم الأساسية

| # | المبدأ | الشرح |
|---|--------|-------|
| 1 | **السياق يُبنى على السيرفر** | العميل لا يرسل بيانات القائمة كاملة؛ `buildAyanContext()` يجلبها من Laravel بتوكن المستخدم |
| 2 | **القراءة vs التعديل** | أدوات القراءة تُنفَّذ فوراً داخل حلقة Gemini؛ أدوات التعديل تُرجع `proposed_action` فقط |
| 3 | **التأكيد الإلزامي** | لا يُطبَّق أي تغيير على القائمة إلا بعد ضغط المستخدم «تأكيد» في modal |
| 4 | **الصلاحيات مزدوجة** | فلترة في Next.js (أي أدوات تُعرَّض لـ Gemini) + Laravel middleware عند التنفيذ الفعلي |
| 5 | **توفير التكلفة** | Fast Path (بدون Gemini) + FAQ Cache + تصنيف Tier A/B/C لاختيار الموديل المناسب |

---

## 3. خريطة الملفات

### النواة — `lib/ai/ayan/`

| الملف | المسؤولية |
|-------|-----------|
| `orchestrator.js` | Fast Path: tier 0–2 بدون Gemini |
| `router/intents.js` | سجل الـ 10 intents مع عبارات المطابقة |
| `router/resolveIntent.js` | مطابقة exact → synonyms → fuzzy |
| `router/normalize.js` | تطبيع النص العربي للمطابقة |
| `workflows/index.js` | توجيه workflow → diagnostic / static / analytics |
| `workflows/analyticsFetch.js` | جلب تحليلات القائمة + cache 45 ثانية |
| `intentRouter.js` | تصنيف Tier A/B/C + اختيار الموديل |
| `context.js` | بناء snapshot السياق حسب audience |
| `contextCache.js` | cache in-process لمدة 5 دقائق |
| `pageContext.js` | pathname → page awareness + quick prompts |
| `prompts.js` | تجميع system prompt |
| `knowledge.js` | جلب وحقن مقالات المعرفة |
| `toolDefinitions.js` | تعريف أدوات Gemini + `buildProposedAction` |
| `tools.js` | تنفيذ أدوات القراءة على السيرفر |
| `executeAction.js` | تنفيذ الإجراءات المؤكدة (client-side) |
| `validateAction.js` | التحقق قبل التنفيذ |
| `executeMenuWizard.js` | إنشاء قائمة كاملة من wizard draft |
| `menuWizard.shared.js` | حالة المعالج (مشترك client + server) |
| `menuData.js` / `menuLookup.js` | جلب بيانات القائمة والبحث |
| `diagnostics.js` | منطق التشخيص (ظهور، طلبات، QR، توصيل) |
| `cards/buildDiagnosticCard.js` | بطاقات تشخيص |
| `cards/buildAnalyticsCard.js` | بطاقات تحليلات |
| `cards/buildStaticCard.js` | بطاقات ثابتة (QR، الخطة) |
| `faqCache.js` | cache ردود FAQ (24 ساعة) |
| `analyticsCache.js` | cache ملخص التحليلات (45 ثانية) |
| `templateCatalogTool.js` | كتالوج قوالب القوائم |
| `tokenEstimate.js` | تقدير tokens للمراقبة |

### API Routes — `app/api/ai/ayan/`

| المسار | الملف | الوظيفة |
|--------|-------|---------|
| `POST /api/ai/ayan/chat` | `chat/route.js` | نقطة الدخول الرئيسية للشات |
| `POST /api/ai/ayan/handoff` | `handoff/route.js` | تحويل لدعم بشري (تذكرة) |
| `GET /api/ai/ayan/template-preview` | `template-preview/route.js` | معاينة قالب للمعالج |
| `POST /api/ai/ayan/knowledge-candidate` | `knowledge-candidate/route.js` | اقتراح مقال معرفة من تذكرة (أدمن) |

### الواجهة — `components/support/`

| المكون | الوظيفة |
|--------|---------|
| `AyanFloatingButton.jsx` | زر عائم يفتح الشات |
| `AyanChatPanel.jsx` | واجهة الشات الرئيسية |
| `SupportWorkspace.jsx` | صفحة الدعم الكاملة (3 تبويبات) |
| `AyanActionConfirmModal.jsx` | تأكيد الإجراءات قبل التنفيذ |
| `AyanHandoffModal.jsx` | تحويل لتذكرة أو WhatsApp |
| `AyanCard.jsx` | عرض البطاقات الغنية |
| `AyanWizardUI.jsx` | واجهة معالج إنشاء القائمة |
| `AyanTemplatePreviewModal.jsx` | معاينة القالب |
| `AyanMessageContent.jsx` | عرض نص الرسائل |
| `AyanVoiceInput.jsx` | إدخال صوتي (Web Speech API) |

### API Clients

| الملف | الاستخدام |
|-------|-----------|
| `features/support/support.api.js` | `sendAyanMessage`, جلسات الشات, handoff |
| `features/admin/ayan.api.js` | إدارة أدمن: معرفة، تذاكر، محادثات |

### صفحات الأدمن — `app/admin/ayan/`

| المسار | الوظيفة |
|--------|---------|
| `/admin/ayan/knowledge` | CRUD مقالات المعرفة |
| `/admin/ayan/knowledge-candidates` | مراجعة مقالات مقترحة بالذكاء الاصطناعي |
| `/admin/ayan/settings` | إعدادات الدعم + `ayan_system_prompt_extra` |
| `/admin/ayan/tickets` | إدارة تذاكر الدعم |
| `/admin/ayan/conversations` | مراجعة محادثات أيان (QA) |

---

## 4. مسار رسالة واحدة (الـ Flow الرئيسي)

عند إرسال رسالة، يمر الطلب بسلسلة أولويات: **Fast Path أولاً**، ثم **FAQ Cache**، ثم **Gemini الكامل**.

```mermaid
flowchart TD
  UserMsg[رسالة المستخدم] --> Auth[تحقق Bearer + Rate limit]
  Auth --> WizardCheck{معالج قائمة نشط؟}
  WizardCheck -->|نعم| SkipFP[تخطي Fast Path]
  WizardCheck -->|لا| FP{Fast Path tier 0-2؟}
  FP -->|نعم| Workflow[runWorkflow + Card]
  FP -->|لا| SkipFP
  SkipFP --> FAQ{FAQ Cache Tier A؟}
  FAQ -->|نعم| Cached[رد مخزّن]
  FAQ -->|لا| Quota{مالك؟ فحص حصة ayan}
  Quota -->|مرفوض| QuotaErr[خطأ حصة]
  Quota -->|مقبول| Classify[classifyAyanIntent A/B/C]
  Classify --> BuildCtx[buildAyanContext + knowledge + prompt]
  BuildCtx --> Gemini[Gemini generateContent]
  Gemini --> ToolLoop{أداة مستدعاة؟}
  ToolLoop -->|قراءة| ExecTool[handleAyanToolCall]
  ExecTool --> Gemini
  ToolLoop -->|تعديل| MutTool[proposed_action]
  ToolLoop -->|نص فقط| Reply[الرد]
  Workflow --> Persist[persistSessionMessages]
  Cached --> Persist
  Reply --> Persist
  MutTool --> Persist
  Persist --> UI[الرد للواجهة]
  MutTool --> Confirm[تأكيد المستخدم]
  Confirm --> Execute[executeAyanAction → menuApi]
```

### تفاصيل كل مرحلة

#### 4.1 المصادقة وحدود الاستخدام

| الآلية | التفاصيل |
|--------|----------|
| المصادقة | Bearer token → Laravel `/auth/me` |
| الأدوار المسموحة | `owner`, `cashier`, `mall_owner`, `platform_admin`, `sales_rep`, `sales_manager` |
| Rate limit | **30 رسالة/ساعة/مستخدم** + **60/ساعة/IP** |
| Temperature | 0.4 — أقل إبداعاً، أكثر دقة |

#### 4.2 Fast Path (الأولوية الأولى)

إذا تطابقت الرسالة مع intent من tier 0–2، يُرجع الرد **بدون استدعاء Gemini** و**بدون استهلاك حصة**.

#### 4.3 FAQ Cache (الأولوية الثانية)

للرسائل Tier A المتكررة: رد مخزّن in-process لمدة **24 ساعة** (حتى 300 إدخال). يُتخطى عند نشاط معالج القائمة.

#### 4.4 مسار Gemini (الأولوية الثالثة)

1. فحص حصة `ayan` (للمالكين فقط)
2. تصنيف Tier A / B / C
3. بناء السياق + جلب المعرفة + الذاكرة + extra prompt
4. استدعاء Gemini مع الأدوات المناسبة
5. حلقة أدوات (حتى 3 تكرارات لـ B و C)
6. `synthesizeToolReply` إذا نُفّذت أدوات بدون نص نهائي
7. تخزين رد Tier A في FAQ cache
8. حفظ الرسائل في Laravel

### شكل الاستجابة

```json
{
  "data": {
    "reply": "نص الرد",
    "card": { "type": "diagnostic", "..." : "..." },
    "proposed_action": { "type": "update_item", "..." : "..." },
    "suggested_actions": [{ "type": "navigate", "href": "/dashboard/menu/qr" }],
    "wizard_ui": null,
    "wizard_draft": {},
    "session_id": "uuid"
  },
  "meta": {
    "model": "gemini-2.0-flash",
    "tier": "B",
    "path": "gemini",
    "gemini_calls": 2,
    "faq_cache_hit": false
  }
}
```

---

## 5. طبقة Fast Path (بدون Gemini)

الملفات: `orchestrator.js` → `resolveIntent()` → `runWorkflow()`

### آلية المطابقة

```
workflowId (من quick prompt) → مباشرة
    ↓
exact match (عبارات محددة)
    ↓
synonyms match (مرادفات)
    ↓
fuzzy match (تشابه Levenshtein ≥ 85%)
    ↓
null → يسقط لمسار Gemini (tier 3)
```

### سجل الـ Intents (10 intents)

| ID | Tier | Workflow | النوع | أمثلة |
|----|------|----------|-------|-------|
| `share_qr` | 0 | `static_share_qr` | ثابت | «كيف اشارك qr» |
| `download_qr` | 0 | `static_download_qr` | ثابت | «كيف احمل qr» |
| `current_plan` | 0 | `static_current_plan` | ثابت | «ما خطتي الحالية» |
| `most_viewed` | 1 | `analytics_most_viewed` | تحليلات | «ما اكثر صنف يشاهد» |
| `analyze_menu` | 1 | `analytics_summary` | تحليلات | «حلل قائمتي» |
| `improve_sales` | 1 | `analytics_sales_tips` | تحليلات | «كيف احسن المبيعات» |
| `menu_not_showing` | 2 | `diagnose_menu_visibility` | تشخيص | «قائمتي لا تظهر» |
| `orders_not_arriving` | 2 | `diagnose_orders_issue` | تشخيص | «لماذا لا تصل طلبات» |
| `delivery_configuration` | 2 | `diagnose_delivery_configuration` | تشخيص | «كيف اضبط التوصيل» |
| `qr_issue` | 2 | `diagnose_qr_issue` | تشخيص | «qr لا يعمل» |

### ماذا يُرجع كل workflow؟

| النوع | المخرجات |
|-------|----------|
| **Static** (tier 0) | نص + بطاقة + `suggested_actions` (روابط تنقل) |
| **Analytics** (tier 1) | نص + بطاقة تحليلات (من API) + روابط |
| **Diagnostic** (tier 2) | نص + بطاقة تشخيص + `proposed_action` اختياري (إصلاح مقترح) |

### Quick Prompts حسب الصفحة

`pageContext.js` يولّد اقتراحات سياقية حسب `pathname` الحالي. عند الضغط على اقتراح، يُرسل `workflow_id` مباشرة لتجاوز المطابقة الحرة.

أمثلة:
- في `/dashboard/menu/qr` → «كيف اشارك qr»
- في `/dashboard/billing` → «ما خطتي الحالية»
- في `/dashboard/analytics` → «حلل قائمتي»

---

## 6. مسار Gemini (Tier A / B / C)

الملف: `intentRouter.js`

### جدول التصنيف

| Tier | الموديل الافتراضي | الأدوات | Max iterations | متى يُستخدم |
|------|-------------------|---------|----------------|-------------|
| **A** | `gemini-2.0-flash-lite` | لا | 0 | أسئلة FAQ، how-to، رسائل قصيرة |
| **B** | `gemini-2.0-flash` | نعم | 3 | تشخيص، تحليلات، CRUD أصناف/تصنيفات |
| **C** | `gemini-2.5-flash` | نعم | 3 | معالج قائمة نشط أو نية إنشاء قائمة |

`GEMINI_MODEL` في البيئة يُعيد تعريف الموديل لكل الـ tiers.

### قواعد التصنيف (regex)

| الأولوية | النمط | النتيجة |
|----------|-------|---------|
| 1 | معالج قائمة نشط | Tier C |
| 2 | «إنشاء قائمة»، «menu wizard» | Tier C |
| 3 | فعل تعديل + اسم صنف/تصنيف | Tier B |
| 4 | تشخيص، QR، طلبات، تحليلات، مول | Tier B |
| 5 | كيف، ما هو، سعر، قالب، إعداد | Tier A |
| 6 | افتراضي: رسالة < 80 حرف | Tier A |
| 7 | افتراضي: رسالة أطول | Tier B |

### حلقة الأدوات

```
Gemini response
    ↓
هل يوجد functionCall؟
    ├─ لا → إرجاع النص
    └─ نعم → handleAyanToolCall()
            ├─ أداة قراءة → نتيجة → إعادة Gemini (≤ max iterations)
            └─ أداة تعديل → proposed_action → توقف الحلقة
```

إذا نُفّذت أدوات قراءة بدون نص نهائي، يُستدعى `synthesizeToolReply()` لكتابة رد بالعربية/الإنجليزية.

---

## 7. بناء السياق (Context)

الملف: `context.js` — يُبنى snapshot مضغوط حسب `audience`.

### محتوى السياق حسب الدور

| audience | ما يُضمَّن |
|----------|------------|
| `owner` | كل القوائم، القائمة النشطة، عينة أصناف/تصنيفات، إعدادات ملخصة، الخطة |
| `cashier` | نفس البنية؛ `can_change_template = false`، `can_manage_categories = false` |
| `tenant` | قائمة المول؛ قالب مقفول |
| `mall` | إعدادات المول، عدد المطاعم؛ بدون صلاحيات تعديل قائمة |

### جدول الصلاحيات

| الصلاحية | owner | cashier | tenant | mall |
|----------|-------|---------|--------|------|
| `can_edit_items` | ✓ | ✓ | ✓ | ✗ |
| `can_create_items` | ✓ | ✓ | ✓ | ✗ |
| `can_manage_categories` | ✓ | ✗ | ✓ | ✗ |
| `can_toggle_orders` | ✓ | ✗ | ✓ | ✗ |
| `can_change_template` | ✓ | ✗ | ✗ | ✗ |
| `can_view_analytics` | ✓ | ✗ | ✓ | ✓ |
| `can_create_menu_wizard` | ✓ | ✗ | ✗ | ✗ |
| `can_run_diagnostics` | ✓ | ✓ | ✓ | ✓ |

هذه الصلاحيات تحدد **أي أدوات Gemini تُعرَّض** في `toolDefinitions.js`.

### Context Cache

`contextCache.js` — cache in-process لمدة **5 دقائق** مفتاحه: `userId:menuId:audience`. يقلل طلبات Laravel المتكررة على نفس instance.

### Page Context

`pageContext.js` يحوّل `pathname` إلى:
- `dashboard_type` (owner / tenant / mall)
- `page_name` (orders, menu_qr, billing, ...)
- `section` (menu, orders, settings, ...)
- تلميحات للـ prompt (`getPageContextHints`)
- اقتراحات سريعة (`getContextualQuickPromptEntries`)

---

## 8. الـ Prompt وقاعدة المعرفة

### طبقات System Prompt (`prompts.js`)

```
1. الهوية: "أنت Ayan، مساعد Tawlah التشغيلي"
2. قواعد السلوك: لا اختراع ميزات، استخدم الأدوات، نص عادي بدون markdown
3. قواعد المعالج: فقط عند can_create_menu_wizard
4. تلميحات الصفحة الحالية
5. سياق JSON مضغوط (slimContextForPrompt)
6. مقالات المعرفة (حتى 5)
7. ذاكرة المحادثات السابقة (حتى 10 رسائل)
8. تعليمات إضافية من الأدمن (ayan_system_prompt_extra)
```

### قاعدة المعرفة

| الجانب | التفاصيل |
|--------|----------|
| جلب المقالات | `GET /support/knowledge?audience=&locale=` |
| حقن في الـ prompt | حتى **5 مقالات**، **400 حرف** لكل مقال |
| تبويب FAQ | نفس المقالات المنشورة |
| إدارة الأدمن | `/admin/ayan/knowledge` — CRUD كامل |
| حقول المقال | `title`, `body`, `tags`, `audiences`, `locale`, `is_published`, `sort_order` |
| تعليمات إضافية | `platform_support_settings.ayan_system_prompt_extra` |

### ذاكرة المحادثات

`GET /support/chat-memory` — آخر **10 رسائل** عبر الجلسات (باستثناء الجلسة الحالية). تُحقن في الـ prompt لتذكّر أيان بسياق سابق.

---

## 9. أدوات Gemini (Function Calling)

### المبدأ

| نوع الأداة | أين تُنفَّذ | المخرجات |
|------------|-------------|----------|
| **قراءة** | السيرفر (`tools.js`) | نتيجة تُعاد لـ Gemini |
| **تعديل** | لا تُنفَّذ على السيرفر | `proposed_action` → modal تأكيد → `executeAyanAction` |

### جدول الأدوات الكامل

| الأداة | النوع | الصلاحية المطلوبة | الوظيفة |
|--------|-------|-------------------|---------|
| `get_menu_summary` | قراءة | دائماً | ملخص القائمة النشطة |
| `list_platform_features` | قراءة | دائماً | مقالات المعرفة حسب topic |
| `search_items` | قراءة | دائماً | بحث أصناف بالاسم (قوائم كبيرة) |
| `diagnose_menu_visibility` | قراءة | دائماً | تشخيص عدم ظهور القائمة |
| `diagnose_qr_issue` | قراءة | دائماً | تشخيص مشاكل QR |
| `diagnose_orders_issue` | قراءة | دائماً | تشخيص عدم وصول الطلبات |
| `diagnose_mall_listing_issue` | قراءة | دائماً | تشخيص ظهور المطعم في المول |
| `get_analytics_summary` | قراءة | `can_view_analytics` | ملخص تحليلات + AI insights |
| `list_categories` | قراءة | `can_edit_items` | قائمة التصنيفات |
| `update_item` | تعديل | `can_edit_items` | اقتراح تعديل صنف |
| `delete_item` | تعديل | `can_edit_items` | اقتراح حذف صنف |
| `create_item` | تعديل | `can_create_items` | اقتراح إنشاء صنف |
| `create_category` | تعديل | `can_manage_categories` | اقتراح إنشاء تصنيف |
| `update_category` | تعديل | `can_manage_categories` | اقتراح إعادة تسمية تصنيف |
| `delete_category` | تعديل | `can_manage_categories` | اقتراح حذف تصنيف فارغ |
| `toggle_accepting_orders` | تعديل | `can_toggle_orders` | فتح/إغلاق استقبال الطلبات |
| `change_template` | تعديل | `can_change_template` | اقتراح تغيير قالب |
| `get_template_catalog` | قراءة | `can_create_menu_wizard` | كتالوج قوالب للمعالج |
| `get_template_preview` | قراءة | `can_create_menu_wizard` | معاينة قالب واحد |
| `create_menu_wizard` | تعديل | `can_create_menu_wizard` | اقتراح إنشاء قائمة كاملة |

### سلوكيات مهمة في `tools.js`

- `search_items` / `list_categories` يملآن `_searchCache` / `_categoryCache` في السياق
- التشخيص يضبط `_recommendedFix` من `pickDiagnosticFix`
- `create_item` يحل التصنيف بالاسم أو يستخدم التصنيف الوحيد تلقائياً
- `delete_category` يُرفض إذا بقي أصناف في التصنيف
- أدوات المعالج تُرجع `wizard_ui` لعرض `AyanWizardUI`

---

## 10. التأكيد والتنفيذ (Client-side)

```mermaid
flowchart LR
  Gemini[Gemini يقترح] --> PA[proposed_action]
  PA --> Modal[AyanActionConfirmModal]
  Modal -->|تأكيد| Validate[validateAyanAction]
  Validate --> Exec[executeAyanAction]
  Exec --> API[menuApi → Laravel]
  Modal -->|إلغاء| Cancel[لا تغيير]
```

### جدول الإجراءات المؤكدة

| `action.type` | API المستدعى |
|---------------|-------------|
| `update_item` | `menuApi.updateItem(menuId, itemId, payload)` |
| `create_item` | `menuApi.createItem(menuId, payload)` |
| `delete_item` | `menuApi.deleteItem(menuId, itemId)` |
| `create_category` | `menuApi.createCategory(menuId, payload)` |
| `update_category` | `menuApi.updateCategory(menuId, categoryId, payload)` |
| `delete_category` | `menuApi.deleteCategory(menuId, categoryId)` |
| `toggle_accepting_orders` | `menuApi.updateMenu(menuId, { settings })` |
| `change_template` | `menuApi.updateMenu(menuId, { template })` + فحص Pro |
| `create_menu_wizard` | `executeMenuWizardAction` → إنشاء قائمة + تصنيفات + أصناف |
| `navigate` | `window.location.href` |

`AyanActionConfirmModal` يعرض معاينة **قبل → بعد** (السعر، القالب، حالة الطلبات، إلخ).

---

## 11. معالج إنشاء القائمة (Menu Wizard)

معالج متعدد الخطوات لإنشاء قائمة جديدة كاملة عبر المحادثة.

### حالة الـ Draft

| الجانب | التفاصيل |
|--------|----------|
| الملف المشترك | `menuWizard.shared.js` (client + server) |
| التخزين المحلي | `localStorage: ayan_menu_wizard_draft_v1_{userId}` |
| التفعيل | Tier C تلقائياً عند نشاط المعالج |
| الأحداث | `wizard_event` + `wizard_draft` في كل طلب شات |

### خطوات المعالج (مبسّطة)

```
1. المستخدم يطلب «إنشاء قائمة جديدة»
2. أيان يسأل عن الاسم ونوع النشاط
3. عرض كتالوج القوالب (AyanWizardUI)
4. اختيار قالب + معاينة (AyanTemplatePreviewModal)
5. اختيار ألوان + تصنيفات + أصناف افتتاحية
6. مراجعة نهائية → proposed_action (create_menu_wizard)
7. تأكيد → executeMenuWizardAction → إنشاء القائمة → توجيه لـ /dashboard/menu
```

### أدوات المعالج

| الأداة | الوظيفة |
|--------|---------|
| `get_template_catalog` | جلب قوالب من Experience Engine |
| `get_template_preview` | تفاصيل قالب واحد |
| `create_menu_wizard` | اقتراح الإنشاء الكامل (يتطلب تأكيد) |

---

## 12. البطاقات الغنية (Cards)

`AyanCard.jsx` يعرض بطاقات تفاعلية بجانب نص الرد.

| نوع البطاقة | المصدر | المحتوى |
|-------------|--------|---------|
| `diagnostic` | `buildDiagnosticCard.js` | نتائج تشخيص + إجراءات مقترحة |
| `analytics` | `buildAnalyticsCard.js` | أرقام تحليلات + أكثر صنف + نصائح |
| `static` | `buildStaticCard.js` | روابط QR، معلومات الخطة |

البطاقات تُولَّد في Fast Path (workflows) أو يمكن لـ Gemini إرجاعها عبر أدوات التشخيص.

---

## 13. الواجهة الأمامية

```mermaid
flowchart TB
  subgraph layouts [Dashboard Layouts]
    OwnerLayout["app/dashboard/layout.jsx"]
    TenantLayout["app/tenant-dashboard/layout.jsx"]
    MallLayout["app/mall-dashboard/layout.jsx"]
  end

  subgraph support [Support Pages]
    SupportWS[SupportWorkspace]
    SupportTab[تبويب Ayan]
  end

  FloatBtn[AyanFloatingButton] --> Panel[AyanChatPanel]
  OwnerLayout --> FloatBtn
  TenantLayout --> FloatBtn
  MallLayout --> FloatBtn
  SupportWS --> SupportTab
  SupportTab --> Panel

  Panel --> SendMsg[supportApi.sendAyanMessage]
  Panel --> Sessions[Laravel chat-sessions]
  Panel --> ConfirmModal[AyanActionConfirmModal]
  Panel --> HandoffModal[AyanHandoffModal]
  Panel --> WizardUI[AyanWizardUI]
  ConfirmModal --> ExecAction[executeAyanAction]
```

### State Management

**لا يوجد** `AyanProvider` أو `useAyan` — كل الحالة محلية داخل `AyanChatPanel` (`useState`).

Hooks مشتركة:
- `useMenuContext` — القائمة النشطة
- `useI18n` — نصوص `support.ayan.*`
- `usePathname` — سياق الصفحة
- `getAuthUser()` — بيانات المستخدم للتنفيذ

### قواعد إظهار الزر العائم

| الشرط | السلوك |
|-------|--------|
| `pathname` ينتهي بـ `/support` | الزر مخفي (الشات في الصفحة) |
| tenant + role=cashier | الزر مخفي |
| mall + pathname يبدأ بـ `/mall-dashboard/settings` | الزر مخفي |

---

## 14. التحويل للدعم البشري (Handoff)

`POST /api/ai/ayan/handoff` — عندما لا يستطيع أيان المساعدة.

```mermaid
sequenceDiagram
  participant User
  participant Panel as AyanChatPanel
  participant Handoff as handoff/route.js
  participant Gemini
  participant Laravel

  User->>Panel: تحدث مع فريق الدعم
  Panel->>Handoff: createHandoffTicket
  Handoff->>Gemini: توليد موضوع التذكرة
  Handoff->>Laravel: POST /support/tickets
  Note over Laravel: metadata.source = ayan_handoff
  Note over Laravel: conversation snapshot
  Laravel-->>Panel: تذكرة جديدة
```

| الخيار | الآلية |
|--------|--------|
| **تذكرة** | Gemini يولّد موضوعاً + آخر 10 رسائل + `page_context` + `menu_id` |
| **WhatsApp** | `AyanHandoffModal` يفتح واتساب مع رسالة جاهزة (`lib/support/contact.js`) |

التذاكر المنشأة عبر Handoff تحمل `metadata.source: "ayan_handoff"` وتظهر شارة «Via Ayan» في `SupportTicketCard`.

---

## 15. التخزين والجلسات

### جداول Laravel (دائمة)

| الجدول | الغرض |
|--------|-------|
| `support_chat_sessions` | جلسة لكل مستخدم (`audience`, `menu_id`, `locale`) |
| `support_chat_messages` | رسائل user/assistant + `metadata` (proposed_action, tier, wizard) |
| `support_knowledge` | مقالات المعرفة المنشورة |
| `support_knowledge_candidates` | مقالات مقترحة بالذكاء الاصطناعي (بانتظار موافقة) |
| `support_tickets` | تذاكر الدعم البشري |
| `platform_support_settings` | `ayan_system_prompt_extra`, بيانات التواصل |

### مسارات API

| المسار | الاستخدام |
|--------|-----------|
| `GET/POST /support/chat-sessions` | إدارة الجلسات |
| `POST /support/chat-sessions/:id/messages` | حفظ الرسائل |
| `GET /support/chat-memory` | ذاكرة عبر الجلسات |
| `GET /support/knowledge` | FAQ + حقن prompt |
| `GET /support/settings` | إعدادات + extra prompt |
| `POST /support/tickets` | إنشاء تذكرة |
| `GET/PATCH /admin/ayan/*` | إدارة أدمن كاملة |

### Caches المؤقتة (in-process على Next.js)

| Cache | الملف | TTL | الحد الأقصى |
|-------|-------|-----|-------------|
| Context | `contextCache.js` | 5 دقائق | 200 إدخال |
| FAQ replies | `faqCache.js` | 24 ساعة | 300 إدخال |
| Analytics | `analyticsCache.js` | 45 ثانية | per user+menu |

### Client-side Storage

| المفتاح | الغرض |
|---------|-------|
| `ayan_menu_wizard_draft_v1_{userId}` | استئناف معالج إنشاء القائمة |

---

## 16. الحصص والفوترة

| المسار | يستهلك حصة `ayan`؟ |
|--------|---------------------|
| Fast Path (tier 0–2) | لا |
| FAQ Cache | لا |
| Gemini (Tier A/B/C) | نعم — للمالكين فقط |

### حدود الخطط

| الخطة | رسائل أيان / شهر |
|-------|------------------|
| Starter | 100 |
| Growth | 300 |

المصدر: `lib/saas/planContract.js` → `AI_QUOTAS`

الفحص: `assertServerAiQuota(token, "ayan")` قبل Gemini، والاستهلاك بعد النجاح.

---

## 17. لوحة الأدمن

| الصفحة | الوظيفة |
|--------|---------|
| `/admin/ayan/knowledge` | CRUD مقالات المعرفة |
| `/admin/ayan/knowledge-candidates` | مراجعة مقالات مقترحة (موافقة/رفض) |
| `/admin/ayan/settings` | هاتف، إيميل، `ayan_system_prompt_extra` |
| `/admin/ayan/tickets` | إدارة تذاكر + «اقتراح مقال من تذكرة» |
| `/admin/ayan/conversations` | مراجعة محادثات أيان (QA، للقراءة فقط) |

### اقتراح مقال من تذكرة

`POST /api/ai/ayan/knowledge-candidate` → Gemini يصيغ مقال KB من تذكرة محلولة → `POST /admin/ayan/knowledge-candidates` → الأدمن يراجع ويوافق.

---

## 18. الأمان

| الآلية | التفاصيل |
|--------|----------|
| لا تنفيذ صامت | كل mutation يمر بـ modal |
| Laravel | `menu.access`, `MenuTemplatePolicy`, plan checks |
| Rate limit | in-memory per Vercel instance (ليس Redis موحّد) |
| Gemini resilience | `callGeminiWithResilience` — retries + fallback models عند overload |

---

## 19. متغيرات البيئة

### Next.js (Vercel)

```env
GEMINI_API_KEY=...                          # مطلوب
GEMINI_MODEL=gemini-2.5-flash               # اختياري — يُعيد تعريف كل tiers
GEMINI_BASE_URL=https://generativelanguage.googleapis.com/v1beta
GEMINI_FALLBACK_MODELS=model1,model2        # اختياري — سلسلة fallback
NEXT_PUBLIC_API_BASE_URL=https://api.tawlah.rest/api
```

### Laravel (Railway)

```env
MAIL_MAILER=...
MAIL_HOST=...
# لإيميل التذاكر عند الإنشاء
```

---

## 20. ملحق: مخطط الاتصال الشامل بين الوحدات

```mermaid
flowchart TB
  subgraph ui [الواجهة]
    AFB[AyanFloatingButton]
    ACP[AyanChatPanel]
    ACM[AyanActionConfirmModal]
    AHM[AyanHandoffModal]
    AWU[AyanWizardUI]
    AC[AyanCard]
  end

  subgraph api [Next.js API]
    Chat[chat/route.js]
    Handoff[handoff/route.js]
    KbCand[knowledge-candidate/route.js]
  end

  subgraph lib [lib/ai/ayan]
    Orch[orchestrator]
    Resolve[resolveIntent]
    Wf[workflows]
    IR[intentRouter]
    Ctx[context + contextCache]
    Pr[prompts + knowledge]
    TD[toolDefinitions]
    TL[tools]
    Diag[diagnostics]
    Cards[cards/*]
    EA[executeAction]
    MW[menuWizard.shared]
    FC[faqCache]
  end

  subgraph external [خدمات خارجية]
    Gemini[Gemini API]
    Laravel[Laravel API]
  end

  AFB --> ACP
  ACP --> Chat
  ACP --> ACM
  ACP --> AHM
  ACP --> AWU
  ACP --> AC
  ACM --> EA

  Chat --> Orch
  Orch --> Resolve --> Wf
  Wf --> Diag --> Cards
  Wf --> Cards
  Chat --> FC
  Chat --> IR
  Chat --> Ctx
  Chat --> Pr
  Chat --> TD
  Chat --> TL
  Chat --> Gemini
  Chat --> Laravel
  Handoff --> Gemini
  Handoff --> Laravel
  KbCand --> Gemini
  EA --> Laravel
  ACP --> Handoff
  ACP --> MW
```

---

## 21. قائمة تحقق للتشغيل

- [ ] `GEMINI_API_KEY` على Vercel
- [ ] `php artisan migrate` على Railway (جداول support_*)
- [ ] ضبط `MAIL_*` + اختبار تذكرة → وصول إيميل
- [ ] تحديث `support_phone` / `support_email` من `/admin/ayan/settings`
- [ ] إضافة 10+ مقالات معرفة عملية بالعربي
- [ ] تجربة Fast Path: «قائمتي لا تظهر» → بطاقة تشخيص
- [ ] تجربة Gemini: «غيّر سعر X» → تأكيد → تحقق في القائمة
- [ ] تجربة Handoff: «تحدث مع فريق الدعم» → تذكرة مع snapshot
- [ ] تجربة كاشير: تأكد أن تغيير القالب مرفوض
- [ ] تجربة tenant مول: تأكد قفل القالب
- [ ] تجربة Menu Wizard: «إنشاء قائمة جديدة» → تأكيد → قائمة جديدة

---

*للتعديل على أيان، ابدأ من `app/api/ai/ayan/chat/route.js` و `lib/ai/ayan/`. للواجهة: `components/support/AyanChatPanel.jsx`.*
