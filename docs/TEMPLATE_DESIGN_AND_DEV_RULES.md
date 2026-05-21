# Template Design & Development Rules

> ملاحظة: المرجع الموحّد الأحدث للمطورين هو [`docs/TEMPLATE_DEVELOPER_GUIDE_AR.md`](./TEMPLATE_DEVELOPER_GUIDE_AR.md).  
> هذا الملف يبقى مرجعًا تفصيليًا مساعدًا لقواعد التصميم والبرمجة.

هذا المستند هو المرجع الرسمي لتصميم وبرمجة أي Template جديد في Safrah.  
الهدف: إضافة تمبلت جديد بسرعة وبجودة متسقة مع البنية الحالية، بدون كسر الـbuilder أو العرض العام للقائمة.

## 1) Architecture Contract (إلزامي)

أي ملف `templates/<id>/Template.jsx` يجب يلتزم بعقد الخصائص الموحد:

- يقبل `TemplateProps` كاملة: `menu`, `categories`, `settings`, `runtime`, `builder`.
- يعتمد على `settings.sections` كرابط وحيد لترتيب/إظهار الأقسام.
- يدعم `builder.enabled` بدون كسر العرض في وضع المشاهدة العادي.
- يوفر `fallback` واضح إذا كانت `sections` فارغة.

المصدر المرجعي للعقد:
- `templates/_shared/propsContract.js`

## 2) هيكل Template قياسي (Recommended Pattern)

الباترن القياسي المعتمد في التمبلتات الحالية:

1. تعريف flags/derived values أعلى المكون:
   - `builderEnabled`
   - `layout`
   - `showImages`
   - `extras` (مع fallback object)
2. تجهيز `ids` للتصنيفات + ربط `useScrollSpy`.
3. كتابة `renderSection(section)` لمعالجة الأنواع الأساسية:
   - `hero`
   - `banner`
   - `featuredItems`
   - `categories`
   - `footer`
4. أي نوع غير معروف يمر عبر:
   - `renderUniversalSection(section, ctx)`
5. الإخراج النهائي عبر:
   - `SectionsPipe sections={settings?.sections} renderSection={...} fallback={...}`

## 3) Design Rules (UI/UX)

### 3.1 الهوية البصرية

- استخدم فقط متغيرات الثيم الموجودة (`--safrah-primary`, `--safrah-accent`, `--safrah-radius`).
- لا تضع ألوان hard-coded إلا إذا كانت جزء واضح من شخصية التمبلت (مثل neon templates).
- لازم كل template يحدد `tone` واضح (`light` / `dark` / `neon`) ويتم تمريره للمكونات المشتركة.

### 3.2 الأقسام الأساسية

- `Hero` يجب أن يكون أول قسم مرئي في `sections`.
- `Categories` يجب أن يعتمد `CategoryTabs` + `CategoryList` إذا كان التمبلت يدعم scroll navigation.
- `Footer` لازم يكون موجود في `fallback` حتى لو لم يُفعّل من الـsections.

### 3.3 الصور والتخطيط

- احترم `settings.showImages` في `CategoryList` و`FeaturedGrid` و`ItemCard`.
- احترم `settings.layout` (`list` / `grid`) بدل فرض layout ثابت إلا إذا التصميم يحتاج استثناء مقصود.
- عند استخدام variants (`card`, `list`, `poster`, `minimal`) اختَر variant ثابت يتناسب مع شخصية التمبلت.

## 4) Engineering Rules (Code)

### 4.1 Safety & Defaults

- طبّق دائمًا fallback آمن:
  - `String(settings?.layout || "grid")`
  - `Boolean(settings?.showImages)`
  - `settings?.extras && typeof settings.extras === "object" ? settings.extras : {}`
- لا تفترض وجود عناصر داخل `categories` أو `items`.
- لا ترجع `undefined` من الفروع الرئيسية في `renderSection`; إمّا JSX أو `null`.

### 4.2 Builder Compatibility

- كل نص قابل للتعديل في الـbuilder لازم يستخدم `EditableText` عندما يكون منطقيًا.
- التحديثات:
  - نصوص section-level عبر `builder?.updateSectionProps?.(sectionId, patch)`.
  - إعدادات عامة/extra عبر `builder?.updateSettings?.(patch)`.
- لا تربط behavior أساسي بوجود builder؛ لازم العرض يشتغل مع وبدون builder.

### 4.3 Reuse أولاً

- استخدم shared parts قبل بناء مكونات جديدة:
  - `Hero`, `Banner`, `FeaturedGrid`, `CategoryList`, `CategoryTabs`, `Footer`, `SectionsPipe`.
- للأنواع المشتركة الجديدة، وسّع `renderUniversalSection` بدل تكرار نفس المنطق في كل template.

### 4.4 Performance Basics

- استخدم flatten مرة واحدة عبر `useFlatItems(categories)` عند الحاجة لـfeatured/lookup.
- تجنب أي loop ثقيل داخل JSX مباشرة إذا يمكن حسابه مسبقًا.
- حافظ على props بسيطة ومباشرة للمكونات المشتركة.

## 5) Rules لإضافة Template جديد (Integration Checklist)

### 5.1 الملفات المطلوبة

- إنشاء `templates/<new-id>/Template.jsx`.
- إضافة entry جديدة في `templates/registry.js` تشمل:
  - `id`
  - `component`
  - `plan`
  - `meta`
  - `defaultSettings`
  - `editableFields`
  - `aliases` (اختياري لكن مفيد للتوافق)

### 5.2 بيانات الـregistry

- `id` لازم يكون stable ومميز.
- `plan` يجب أن يكون `free` أو `pro`.
- `meta.categories` ضمن القيم المسموحة (`all`, `fast-food`, `cafe`, `premium`, `creative`).
- `defaultSettings` لازم تبقى ضمن `NormalizedSettings` contract.

### 5.3 التوافق مع العرض والاختيار

- `templates/getTemplateComponent.js` سيعمل تلقائيًا إذا أُضيفت entry صحيحة.
- `lib/menuTemplateCatalog.js` يسحب metadata من `TEMPLATE_REGISTRY` تلقائيًا.
- aliases مهمة للحفاظ على التوافق مع قيم قديمة مخزنة في قاعدة البيانات.

### 5.4 التحقق

- تأكد أن `templates/__tests__/registry.smoke.js` يبقى متوافقًا مع العدد/المعرفات/aliases.
- اختبر fallback عمليًا:
  - `settings.sections` فارغة.
  - `categories` فارغة.
  - template id غير معروف (يجب الرجوع لـ`universal`).

## 6) Do / Don't (مختصر عملي)

### Do

- Do: استخدم `SectionsPipe` كمسار موحد لتركيب الأقسام.
- Do: مرر `tone` لكل shared parts للحفاظ على انسجام الألوان.
- Do: ضع `fallback` واضح ومستقر.
- Do: استخدم `renderUniversalSection` كـfallthrough نهائي.

### Don't

- Don't: تكرر نفس JSX للمكونات المشتركة داخل كل template بدون داعي.
- Don't: تفترض أن `extras` موجودة أو أنها object دائمًا.
- Don't: تبني template لا يحترم `showImages` و`layout`.
- Don't: تضيف section type جديد في template واحد فقط بدون دعم مشترك عند الحاجة.

## 7) هل يمكن إضافة خاصية البحث؟

نعم، ممكن إضافتها بسهولة وبمخاطر منخفضة نسبيًا بسبب البنية الحالية:

- البيانات جاهزة على مستوى `categories[].items[]`.
- العرض المركزي يمر عبر `CategoryList`.
- التمبلتات تدير state محليًا أصلًا (مثل `extras`, `activeId`)، لذلك إضافة `query` طبيعية.

## 8) تصميم مقترح لميزة البحث (Progressive)

### المرحلة 1 (Low Risk - Client Side)

- إضافة `query` state داخل template.
- إنشاء `filteredCategories` عبر:
  - الإبقاء على نفس التصنيفات.
  - تصفية items داخل كل تصنيف بناءً على اسم الصنف.
  - إزالة التصنيفات الفارغة بعد التصفية.
- تمرير `filteredCategories` إلى:
  - `CategoryTabs`
  - `CategoryList`
- عند `query` فارغة: يرجع السلوك الافتراضي 100%.

### المرحلة 2 (توحيد السلوك)

- إنشاء `templates/_shared/parts/TemplateSearchBar.jsx`.
- توحيد:
  - placeholder
  - clear action
  - empty state message
- إدراجه في التمبلتات الأساسية أولًا (`universal`, `cafe-modern`, `fast-food`) ثم التوسعة للباقي.

### المرحلة 3 (اختياري لاحقًا)

- بحث أعمق (name + description + categoryName).
- دعم debouncing.
- البحث server-side للمنيو الكبيرة جدًا (إذا ظهرت مشاكل أداء فعلية).

```mermaid
flowchart TD
  searchInput[TemplateSearchBar] --> queryState[queryStateInTemplate]
  queryState --> filterStep[filterCategoriesItems]
  filterStep --> tabs[CategoryTabsFiltered]
  filterStep --> categoryList[CategoryListFiltered]
  categoryList --> itemCards[ItemCardRender]
```

## 9) Acceptance Criteria

- أي مطور يقدر ينشئ template جديد باتباع هذا الملف فقط.
- التمبلت الجديد يلتزم بـ`TemplateProps` و`SectionsPipe` وfallback بدون كسر builder.
- خطة البحث واضحة وتدريجية وقابلة للتنفيذ دون إعادة هيكلة كبيرة.
