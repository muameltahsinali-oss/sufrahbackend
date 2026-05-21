# دليل مطور القوالب ومحرر القوالب (Safrah)

هذا الدليل هو المرجع الرسمي للمطورين لفهم:

- كيف يعمل محرر القوالب في Safrah من التحميل حتى الحفظ والعرض.
- ما هي القوالب الفعالة والمنشورة حاليًا، وما الفرق بينها وبين القوالب المسودة.
- كيف تصمم وتبرمج وتضيف قالبًا جديدًا بشكل صحيح ومتوافق مع النظام الحالي.

---

## 1) نظرة عامة على النظام

نظام القوالب في Safrah مبني على ثلاث واجهات تخصيص، وكلها تصب في نفس نموذج البيانات:

1. معرض اختيار القالب: [`app/dashboard/templates/page.jsx`](../app/dashboard/templates/page.jsx)
2. تخصيص المظهر السريع: [`app/dashboard/menu/appearance/page.jsx`](../app/dashboard/menu/appearance/page.jsx)
3. المحرر العميق للقالب: [`app/dashboard/menu/editor/page.jsx`](../app/dashboard/menu/editor/page.jsx)

التخزين النهائي دائمًا على سجل القائمة:

- `menu.template`
- `menu.settings`

والعرض النهائي (في المعاينة والصفحة العامة) يمر عبر:

- [`components/menu/MenuRenderer.jsx`](../components/menu/MenuRenderer.jsx)

```mermaid
flowchart TB
  subgraph surfaces [واجهات التخصيص]
    picker["/dashboard/templates"]
    appearance["/dashboard/menu/appearance"]
    editor["/dashboard/menu/editor"]
  end
  subgraph persistence [التخزين]
    api["PUT /menus/:id"]
    menuRecord["menu.template + menu.settings"]
  end
  subgraph rendering [العرض]
    menuRenderer["MenuRenderer"]
    templateRegistry["templates/registry.js"]
    templateComp["templates/<id>/Template.jsx"]
  end
  picker --> menuRecord
  appearance --> api
  editor --> api
  api --> menuRecord
  menuRecord --> menuRenderer
  menuRenderer --> templateRegistry
  templateRegistry --> templateComp
```

---

## 2) المصدر المركزي للقوالب (Template Registry)

المصدر الوحيد للحقيقة هو:

- [`templates/registry.js`](../templates/registry.js)

كل قالب في `TEMPLATE_REGISTRY` يحتوي على:

- `id`: معرف القالب.
- `component`: مكون React الذي يرسم القالب.
- `plan`: `free` أو `pro`.
- `meta`: بيانات العرض (الاسم، الوصف، التصنيفات، preview، `tone`، `hidden`).
- `defaultSettings`: إعدادات افتراضية للقالب.
- `editableFields`: الحقول التي تظهر في محرر القالب (`DynamicInspector`).
- `aliases`: معرفات قديمة متوافقة مع القالب الحالي.

دوال أساسية:

- `resolveTemplateId`: يحل alias إلى ID قانوني، وأي قيمة غير معروفة ترجع `universal`.
- `templatesAllowedForPlan`: تصفية القوالب حسب خطة المستخدم.

مرجع العقد الرسمي (Props + Registry):

- [`templates/_shared/propsContract.js`](../templates/_shared/propsContract.js)

---

## 3) القوالب المسجلة حاليًا (13) والمنشورة (7)

> المنشور يعني `meta.hidden !== true` ويظهر في المعرض والمحرر.

| ID | plan | tone | pattern | الحالة |
|----|------|------|---------|--------|
| `universal` | free | light | `StandardMenuShell` | منشور |
| `cafe-modern` | free | light | قالب مخصص (Legacy) | مسودة مخفية |
| `fast-food` | pro | light | قالب مخصص (Legacy) | مسودة مخفية |
| `fast-food-modern` | free | light | `StandardMenuShell` | منشور |
| `clay-reveal` | pro | light | `StandardMenuShell` | منشور |
| `dish-editorial` | pro | dark | `StandardMenuShell` | منشور |
| `pizza-italian` | pro | light | `StandardMenuShell` | منشور |
| `bakery` | pro | light | `StandardMenuShell` | منشور |
| `kids-family` | pro | light | قالب مخصص (Legacy) | مسودة مخفية |
| `steakhouse-grill` | pro | dark | قالب مخصص (Legacy) | مسودة مخفية |
| `fine-dining` | pro | dark | قالب مخصص (Legacy) | مسودة مخفية |
| `luxury-elite` | pro | dark | `StandardMenuShell` | منشور |
| `futuristic` | pro | neon | قالب مخصص (Legacy) | مسودة مخفية |

النتيجة:

- 7 قوالب منشورة فعالة للمستخدم.
- 6 قوالب مسودة/داخلية مخفية من الواجهة.

---

## 4) شرح نظام محرر القوالب بالتفصيل

الصفحة الرئيسية:

- [`app/dashboard/menu/editor/page.jsx`](../app/dashboard/menu/editor/page.jsx)

### 4.1 دورة التحميل (Load Pipeline)

1. جلب بيانات القائمة عبر `GET /menus/:menuId`.
2. تحميل `settings` و`template` في Zustand عبر `hydrate`.
3. جلب `categories` و`items` للمعاينة.
4. بناء بيانات المعاينة وإرسالها إلى `MenuRenderer`.

ملفات رئيسية:

- Store: [`features/editor/editor.store.js`](../features/editor/editor.store.js)
- API: [`features/menu/menu.api.js`](../features/menu/menu.api.js)
- Renderer: [`components/menu/MenuRenderer.jsx`](../components/menu/MenuRenderer.jsx)

### 4.2 دورة الحفظ (Save Pipeline)

عند الحفظ:

- يبني المحرر payload عبر:
  - [`features/editor/buildPreviewSettings.js`](../features/editor/buildPreviewSettings.js)
- يرسل:
  - `PUT /menus/:menuId` مع `{ template, settings }`
- بعد النجاح:
  - `markSaved()` لتحديث snapshot المحفوظ.

التحقق من وجود تعديلات غير محفوظة:

- `buildSaveSignature` (توقيع الحالي) مقارنة بـ `savedSig` (توقيع آخر حفظ).

### 4.3 إدارة الحالة في Zustand

الملف:

- [`features/editor/editor.store.js`](../features/editor/editor.store.js)

أهم الوظائف:

- `hydrate`
- `patchDraft`
- `setDraftTemplate`
- `markSaved`
- `resetToSaved`
- `undo` / `redo` (سجل محدود `HISTORY_CAP = 32`)
- أقسام: `addSection`, `removeSection`, `duplicateSection`, `reorderSections`, `moveSection`, `toggleSection`, `updateSectionProps`, `renameSection`

### 4.4 التبويبات الثلاثة

1. **Design**
   - اختيار قالب
   - ألوان وخط ونصف قطر
   - `layoutMode` و`categoryMode`
   - Bottom nav عام
2. **Sections**
   - إدارة الأقسام (إضافة/ترتيب/تعديل)
   - محرر ديناميكي للحقول (`editableFields`)
3. **Motion**
   - حركة القالب
   - سرعة الأنيميشن
   - Page Loader

ملفات مهمة:

- [`features/editor/constants.js`](../features/editor/constants.js)
- [`features/editor/sectionCatalog.js`](../features/editor/sectionCatalog.js)
- [`features/editor/SectionsPanel.jsx`](../features/editor/SectionsPanel.jsx)
- [`features/editor/DynamicInspector.jsx`](../features/editor/DynamicInspector.jsx)
- [`components/menu/PageLoaderHost.jsx`](../components/menu/PageLoaderHost.jsx)
- [`templates/_shared/loaders/bank.js`](../templates/_shared/loaders/bank.js)

### 4.5 نظام الأقسام (Section System)

كتالوج الأنواع:

- [`features/editor/sectionCatalog.js`](../features/editor/sectionCatalog.js)

أنواع مدعومة حاليًا:

- `hero`, `categories`, `footer` (أساسية ومقيدة)
- `banner`, `featuredItems`, `horizontalRail`
- `categoryNavigator`, `gallery`, `testimonials`
- `spacer`, `bottomDock`

الرندر المشترك:

- [`templates/_shared/parts/renderUniversalSection.js`](../templates/_shared/parts/renderUniversalSection.js)

### 4.6 `builder` API في المعاينة

المعاينة داخل المحرر تمرر `builder` حتى يدعم القالب التحديد والسحب والتعديل الحي:

- `enabled`
- `selectedSectionId`
- `onSelect`
- `onRequestAddAt`
- `updateSectionProps`
- `updateSettings`

تغليف أقسام المعاينة:

- [`components/menu/builder/SectionShell.jsx`](../components/menu/builder/SectionShell.jsx)

### 4.7 الصلاحيات والخطط

الملف:

- [`lib/permissions.js`](../lib/permissions.js)

نقاط مهمة:

- `advanced_editor` ميزة Pro.
- `isTemplateAllowed` يتحقق من صلاحية القالب حسب الخطة.

---

## 5) نموذج الإعدادات `settings` (Contract + Normalization)

عقد البيانات:

- [`templates/_shared/propsContract.js`](../templates/_shared/propsContract.js)

التطبيع والدمج:

- [`lib/menuSettings.js`](../lib/menuSettings.js)

حقول أساسية:

- ألوان: `primaryColor`, `secondaryColor`, `accentColor`
- حركة: `motion`, `templateTransition`, `animationSpeed`
- شكل عام: `fontFamily`, `radius`, `spacing`
- تخطيط: `layout`, `layoutMode`, `categoryMode`
- تنقل سفلي: `bottomNav`
- أقسام: `sections[]`
- محتوى إضافي خاص بالقالب: `extras`

صيغة عنصر القسم:

```js
{ id: "hero", type: "hero", enabled: true, props: {}, label: "..." }
```

قواعد مهمة:

- أي إعداد ناقص يُكمَّل بالتطبيع.
- `extras` حقيبة مفتوحة لكل قالب.
- `mergeWithTemplateDefaults` يضمن تطبيق الافتراضيات الخاصة بالقالب.

---

## 6) كيفية برمجة وتصميم قالب جديد

### 6.1 المسار الموصى به (Pattern A)

استخدم `StandardMenuShell` بدل بناء قالب كامل من الصفر:

- [`templates/_shared/shell/StandardMenuShell.jsx`](../templates/_shared/shell/StandardMenuShell.jsx)

مثال:

```jsx
import StandardMenuShell from "../_shared/shell/StandardMenuShell";

export default function MyBrandTemplate({ menu, categories, settings, runtime, builder }) {
  return (
    <StandardMenuShell
      templateId="my-brand"
      tone="light"
      menu={menu}
      categories={categories}
      settings={settings}
      runtime={runtime}
      builder={builder}
    />
  );
}
```

### 6.2 خطوات الإضافة (Checklist)

1. أنشئ الملف:
   - `templates/<new-id>/Template.jsx`
2. أضف entry في:
   - [`templates/registry.js`](../templates/registry.js)
3. حدّد:
   - `id`, `component`, `plan`, `meta`, `defaultSettings`, `editableFields`
4. أضف مفاتيح الترجمة:
   - [`lib/i18n/dictionaries.js`](../lib/i18n/dictionaries.js)
5. (اختياري) هيرو خاص بالقالب:
   - [`templates/_shared/heroes/PublishedHeroRouter.jsx`](../templates/_shared/heroes/PublishedHeroRouter.jsx)
6. (اختياري) loader افتراضي خاص:
   - [`templates/_shared/loaders/bank.js`](../templates/_shared/loaders/bank.js)
7. (اختياري) معاينة تسويقية:
   - [`components/templates/TemplateStylePreview.jsx`](../components/templates/TemplateStylePreview.jsx)
8. اختبر registry:
   - [`templates/__tests__/registry.smoke.js`](../templates/__tests__/registry.smoke.js)

### 6.3 قواعد تصميم القالب

- استخدم متغيرات الثيم (`--safrah-primary`, `--safrah-accent`, `--safrah-radius`).
- حدّد `tone` واضح (`light` أو `dark` أو `neon`).
- احترم `settings.showImages`.
- احترم `layout` و`layoutMode` بدل فرض Layout ثابت.
- اجعل العرض يعمل مع وبدون builder.

### 6.4 قواعد هندسية

- لا تفترض وجود بيانات (`categories`, `items`, `extras`).
- وفّر fallback واضح إذا كانت `sections` فارغة.
- عند الحاجة لنوع قسم جديد:
  1. أضفه في [`features/editor/sectionCatalog.js`](../features/editor/sectionCatalog.js)
  2. أضف renderer في [`templates/_shared/parts/renderUniversalSection.js`](../templates/_shared/parts/renderUniversalSection.js)

### 6.5 متى تستخدم Pattern B (Legacy)

القوالب المخصصة بالكامل (مثل `futuristic`) مفيدة فقط عندما تحتاج تجربة مختلفة جذريًا لا تغطيها `StandardMenuShell`.

للقوالب الجديدة، ابدأ دائمًا بـ Pattern A ثم وسّع تدريجيًا.

```mermaid
sequenceDiagram
  participant dev as Developer
  participant reg as registry.js
  participant editor as editor/constants
  participant renderer as MenuRenderer

  dev->>dev: create templates/new-id/Template.jsx
  dev->>reg: add TEMPLATE_REGISTRY entry
  reg->>editor: template options and presets update automatically
  dev->>renderer: preview in /dashboard/menu/editor
  dev->>dev: run registry smoke tests and manual QA
```

---

## 7) نظام Page Loader للمطورين

مصادره:

- بنك الإعدادات: [`templates/_shared/loaders/bank.js`](../templates/_shared/loaders/bank.js)
- المضيف وقت العرض: [`components/menu/PageLoaderHost.jsx`](../components/menu/PageLoaderHost.jsx)

الإعدادات الفعالة محفوظة غالبًا في:

- `settings.extras.pageLoader`

مهم:

- التهيئة النهائية تمر عبر `resolvePageLoader`.
- أي سلوك loader جديد يجب إضافته في `bank.js` + view component ضمن:
  - [`templates/_shared/loaders/views`](../templates/_shared/loaders/views)

---

## 8) اختبار واعتماد أي قالب جديد

### 8.1 اختبارات وظيفية سريعة

1. قالب جديد يظهر في المعرض (إذا `hidden: false`).
2. يفتح ويعرض داخل المحرر بدون أخطاء.
3. الحقول المعرفة في `editableFields` تظهر في `DynamicInspector`.
4. الحفظ يرسل `template` + `settings` ويعود بنجاح.
5. العرض العام عبر slug يرسم القالب نفسه.

### 8.2 سيناريوهات حافة مهمة

- `sections` فارغة.
- `categories` فارغة.
- `template` alias قديم.
- مستخدم Free يحاول قالب Pro.

### 8.3 ملف تحقق

- [`tests/editor-contract-check.mjs`](../tests/editor-contract-check.mjs)

---

## 9) مراجع إضافية

- قواعد تصميم وتطوير القوالب: [`docs/TEMPLATE_DESIGN_AND_DEV_RULES.md`](./TEMPLATE_DESIGN_AND_DEV_RULES.md)
- تقرير مفصل عن محرر القوالب: [`docs/TEMPLATE_EDITOR_REPORT_AR_FULL.md`](./TEMPLATE_EDITOR_REPORT_AR_FULL.md)
- مرونة المعمارية: [`docs/TEMPLATE_FLEXIBILITY_ARCHITECTURE.md`](./TEMPLATE_FLEXIBILITY_ARCHITECTURE.md)

هذا الدليل هو المرجع الأساسي للمطورين. الملفات الأخرى تبقى مراجع تفصيلية داعمة.
