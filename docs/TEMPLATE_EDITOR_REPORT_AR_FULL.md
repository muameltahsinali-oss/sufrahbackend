# تقرير شامل: محرر قوالب القائمة (Safrah / Tawlah)

> ملاحظة: للاعتماد اليومي للمطورين، استخدم الدليل الموحّد [`docs/TEMPLATE_DEVELOPER_GUIDE_AR.md`](./TEMPLATE_DEVELOPER_GUIDE_AR.md).  
> هذا التقرير يبقى مرجعًا تحليليًا موسعًا للبنية الحالية.

**الإصدار:** مبني على شيفرة المستودع (2026) — يغطي مسارات الواجهة، نموذج البيانات، الأقسام، الحركة، محمّلات الصفحة، الخطوط، والصلاحيات.

---

## 1) ما المقصود بـ «محرر القوالب» في هذا المشروع؟

في Safrah لا يوجد ملف واحد اسمه حرفيًا «TemplateEditor»؛ بل **نظام متعدد الطبقات**:


| الطبقة                   | الوصف                                                                           | المسار الرئيسي                                                                            |
| ------------------------ | ------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| **معرض اختيار القالب**   | اختيار قالب قبل/أثناء إنشاء القائمة، فلترة بالتصنيف، معاينة صورة، قفل قوالب Pro | `app/dashboard/templates/page.jsx`                                                        |
| **تخصيص المظهر السريع**  | ألوان + شعار + غلاف (بدون أقسام/Layout عميق)                                    | `app/dashboard/menu/appearance/page.jsx` → `components/dashboard/menu-edit/DesignTab.jsx` |
| **المحرر البصري العميق** | قالب حي، إعدادات تصميم كاملة، أقسام، سحب وإفلات، حركة، Page Loader، معاينة هاتف | `app/dashboard/menu/editor/page.jsx`                                                      |


كل الطبقات تلتقي في النهاية في `**menu.settings`** + `**menu.template**` المحفوظين عبر API، وتُعرض القائمة العامة عبر `**MenuRenderer**` (`components/menu/MenuRenderer.jsx`) — أي أن المعاينة في المحرر **نفس مسار العرض العام** (مع اختلافات `builder` و`draftSettingsOnly`).

---

## 2) المصدر الوحيد للحقيقة: السجل المركزي للقوالب

الملف `templates/registry.js` يعرّف `**TEMPLATE_REGISTRY`**: كل عنصر يحتوي على:

- `**id**`: المعرف القانوني المحفوظ في قاعدة البيانات.
- `**component**`: مكوّن React للقالب (`templates/<id>/Template.jsx` أو ما يعادله).
- `**plan**`: `free` أو `pro` — يحدد من يستطيع اختيار القالب في الواجهة ويُراجع من الخادم أيضًا.
- `**meta**`: وصف تسويقي، وسوم، تصنيفات فلترة، صورة معاينة، `tone` (مثل `light` / `dark` / `neon`)، و `**hidden: true**` لإخفاء القالب من معرض الاختيار والمحرر (قوالب مسودة/داخلية).
- `**defaultSettings**`: إعدادات افتراضية تُدمج مع إعدادات المستخدم (`mergeWithTemplateDefaults`).
- `**editableFields**`: حقول ديناميكية يقرأها `**DynamicInspector**` لعرض حقول خاصة بالقالب (نص، صورة، select، …).
- `**aliases**`: أسماء قديمة تُحل إلى `id` الحالي (`resolveTemplateId`).

**القوالب المنشورة (`hidden !== true`)** وقت كتابة التقرير تشمل على سبيل المثال: `fast-food-modern`, `clay-reveal`, `dish-editorial`, `bakery`, `luxury-elite` — بينما قوالب مثل `universal`, `cafe-modern`, `fast-food` قد تكون `hidden` وتبقى كافتراضات تقنية أو مسارات ترحيل.

الكتالوج الظاهر في صفحة القوالب يُشتق من السجل عبر `lib/menuTemplateCatalog.js` (`MENU_TEMPLATE_CATALOG`, تبويبات: الكل، fast-food، cafe، premium، creative).

---

## 3) عقد القالب (Props Contract)

الملف `templates/_shared/propsContract.js` يوثّق أن كل `Template.jsx` يجب أن يقبل:

- `**menu`**: بيانات القائمة (اسم، slug، إعدادات، …).
- `**categories**`: مصفوفة فئات وكل فئة `items`.
- `**settings**`: إعدادات **مطبّعة ومطبّعة** (`normalizeMenuSettings`).
- `**runtime`**: حالة الطلبات (سلة، إضافة للسلة، تخصيص الصنف، …) من `useOrderRuntime`.
- `**builder**`: اختياري — عند التحرير يُمرَّر API للبناء (تحديد قسم، تحديث props، إلخ).

هذا العقد هو ما يمنح **مساحة إبداعية داخل إطار ثابت**: القالب يختلف بصريًا وسلوكيًا، لكن واجهة المحرر والـ API تبقيان متوقعتين.

---

## 4) نموذج الإعدادات `settings` (بعد التطبيع)

`lib/menuSettings.js` — الدالة `**normalizeMenuSettings`** — تضمن قيمًا آمنة وتملأ الافتراضيات. أهم الحقول:

### 4.1 العلامة والألوان


| الحقل                           | المعنى                                                                       |
| ------------------------------- | ---------------------------------------------------------------------------- |
| `schemaVersion`                 | حاليًا `1`                                                                   |
| `currency`                      | عرض العملة للضيف (حاليًا `IQD`)                                              |
| `primaryColor`                  | لون أساسي hex صالح                                                           |
| `secondaryColor`, `accentColor` | اختياري؛ إن فُرغ يُشتق من الأساسي عبر `resolveThemeColors` / `safrahPalette` |
| `colorScheme`                   | حاليًا يُثبَّت على `light` في التطبيع                                        |


### 4.2 الحركة والانتقال


| الحقل                | القيم المسموحة                                                                                                     |
| -------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `motion`             | `on` | `off`                                                                                                       |
| `templateTransition` | `fade` | `none`                                                                                                    |
| `sectionHighlight`   | boolean — تمييز القسم المختار في وضع المحرر                                                                        |
| `animationSpeed`     | `slow` | `normal` | `fast` — يُحوَّل في `MenuRenderer` إلى مدة CSS `--safrah-tpl-dur` (تقريبًا 320 / 220 / 160 ms) |


### 4.3 الطباعة والشكل


| الحقل        | القيم                                                |
| ------------ | ---------------------------------------------------- |
| `fontFamily` | `system` | `inter` | `serif` | `mono`                |
| `radius`     | `sm` … `2xl` → يُحوَّل إلى `--safrah-radius` بالبكسل |
| `spacing`    | `compact` | `normal` | `spacious` → `--safrah-space` |


**ربط الخطوط بـ CSS الفعلي** (`themeStyleFromSettings`):

- `**system`** و `**inter**`: `ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif` (نفس المكدس تقريبًا؛ «inter-like» اسم تسويقي).
- `**serif**`: `ui-serif, Georgia, Cambria, Times New Roman, Times, serif`
- `**mono**`: `ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, Liberation Mono, monospace`

**متغيرات CSS العامة** تُحقن على غلاف القالب:

- `--safrah-primary`, `--safrah-secondary`, `--safrah-accent`
- `--safrah-neon`, `--safrah-ion` (لأنماط مثل futuristic)
- `--safrah-radius`, `--safrah-space`

### 4.4 التخطيط وعرض الفئات


| الحقل          | المعنى                                                                                                           |
| -------------- | ---------------------------------------------------------------------------------------------------------------- |
| `layout`       | `grid` | `list` — legacy لكن ما زال مستخدمًا؛ يُزامن جزئيًا مع `layoutMode` في المحرر                            |
| `layoutMode`   | `grid` | `list` | `cardscompact` | `appfeed` | `horizontalrails`                                                 |
| `categoryMode` | `tabs` | `tabswithall` | `allonly` | `nested`                                                                    |
| `showImages`   | إظهار صور الأصناف في البطاقات                                                                                    |
| `bottomNav`    | `{ enabled, style: floating|docked|minimal, items[] }` — حتى 6 عناصر، كل عنصر `id`, `label`, `target`, `enabled` |


### 4.5 الأقسام `sections`

مصفوفة من `{ id, type, enabled, props?, label? }`. إن نقص نوع من الأنواع القياسية يُعاد إدراجه من الافتراضيات؛ ثم `**ensureUniqueSectionIds`** يمنع تضارب المعرفات.

### 4.6 الحقيبة `extras`

كائن مفتوح لكل قالب: مثل `heroBadge`, `searchEnabled`, `pageLoader`, … — لا يُعرَّف شكله بالكامل في الطبقة العامة؛ `**buildPreviewSettings**` يمرّره كما هو (مع تطبيع `featuredItems.maxItems` بين 1 و 24).

---

## 5) حفظ المعاينة: `buildPreviewSettings`

`features/editor/buildPreviewSettings.js` يبني الـ payload المرسل مع `PUT` (مع `template`). يضمن:

- تمرير `layoutMode`, `categoryMode`, `bottomNav`, `extras`, …
- تقييد `**featuredItems` → `props.maxItems**` بين 1 و 24.

التوقيع المحفوظ للمقارنة بعد الحفظ: `buildSaveSignature` في نفس الملف؛ يستخدمه `editor.store` لمعرفة **التغيير غير المحفوظ**.

---

## 6) المحرر العميق: الواجهة والتخطيط

الملف: `app/dashboard/menu/editor/page.jsx`.

### 6.1 شريط أدوات لاصق (Sticky)

- رجوع للقائمة (مع تأكيد إن وُجدت تغييرات غير محفوظة).
- فتح القائمة الحية في تبويب جديد (حسب `slug`).
- مؤشر **محفوظ / غير محفوظ**.
- **تكبير المعاينة**: 90% / 100% / 110% عبر خاصية CSS `zoom` على شاشة الهاتف (تجربة جهاز واحد).
- **تراجع / إعادة** + **حفظ** (معطّل إن لا يوجد `dirty`).
- اختصارات لوحة المفاتيح: **Ctrl/Cmd+S** للحفظ، **Ctrl/Cmd+Z** للتراجع، **Ctrl/Cmd+Shift+Z** للإعادة.

### 6.2 تنبيه المغادرة

عند `isDirty` يُسجَّل `beforeunload` لمنع فقدان التعديلات.

### 6.3 التبويبات الثلاثة

1. **Design (تصميم)** — Presets، اختيار القالب، الألوان، الخط، نصف القطر، أوضاع التخطيط، المسافات، صور الأصناف، وضع الفئات، شريط التنقل السفلي العام.
2. **Sections (أقسام)** — لوحة `SectionsPanel` مع إضافة/تكرار/إخفاء/ترتيب ومحتوى كل قسم.
3. **Motion (حركة)** — إعدادات الحركة العامة + **محرّك Page Loader** الكامل.

### 6.4 عمود المعاينة

- إطار **هاتف** (notch، أزرار جانبية زخرفية، ظلال).
- `**MenuRenderer`** مع:
  - `previewTemplate` = القالب المختار في المسودة.
  - `previewSettings` = ناتج `buildPreviewSettings(useDeferredValue(draft))` لتخفيف الارتجاج.
  - `draftSettingsOnly` — المعاينة تعتمد على المسودة وليس دمجًا مع إعدادات الخادم القديمة في جلسة التحرير.
  - `builder` — كائن يضم: تمكين البناء، ترتيب الأقسام، `selectedSectionId`, `onSelect`, `onRequestAddAt`, `updateSectionProps`, `updateSettings`, تكرار/حذف، `motion`, `sectionHighlight`, `animationSpeed`.

### 6.5 السحب والإفلات (DnD)

باستخدام `@dnd-kit`: إعادة ترتيب **الأقسام المفعّلة فقط** في المعاينة؛ `DragOverlay` يعرض اسم القسم المترجم.

### 6.6 التمرير المتزامن مع الاختيار

عند تغيير `selectedSectionId` يُستدعى `scrollIntoView` على عنصر يحمل `data-section-id` داخل المعاينة.

---

## 7) حالة المحرر (Zustand)

`features/editor/editor.store.js`:

- `**hydrate`**: تحميل من الخادم بعد `normalizeMenuSettings`.
- `**patchDraft**`: تحديثات سريعة مع دفع للتاريخ كل ~400ms لتجميع الخطوات.
- `**setDraftTemplate**`: تغيير قالب = خطوة تراجع منفصلة.
- `**undo` / `redo**`: تاريخ محدود (`HISTORY_CAP = 32`).
- عمليات الأقسام: `addSection`, `addSectionAt`, `removeSection`, `duplicateSection`, `moveSection`, `reorderSections`, `toggleSection`, `updateSectionProps`, `renameSection` — تدفع للتاريخ بشكل **منفصل** لدقة التراجع الهيكلي.

---

## 8) كتالوج أنواع الأقسام والمحرر

المصدر: `features/editor/sectionCatalog.js` + واجهات في `SectionsPanel.jsx` + الرندر المشترك `templates/_shared/parts/renderUniversalSection.js`.


| النوع (`type`)      | المجموعة | ملاحظات                                              |
| ------------------- | -------- | ---------------------------------------------------- |
| `hero`              | layout   | مرة واحدة، **locked** — لا يُحذف آخر مثيل            |
| `categories`        | layout   | مرة واحدة، locked                                    |
| `footer`            | layout   | مرة واحدة، locked                                    |
| `banner`            | content  | متعدد؛ props: عنوان، وصف، CTA، رابط                  |
| `featuredItems`     | content  | متعدد؛ عنوان، `maxItems`، `itemIds` من قائمة الأصناف |
| `horizontalRail`    | content  | سكة أفقية؛ عنوان، أصناف، حد أقصى                     |
| `categoryNavigator` | layout   | متعدد؛ يعرض `CategoryTabs` حسب السياق                |
| `gallery`           | media    | صور URL + alt، أعمدة 2/3/4                           |
| `testimonials`      | social   | آراء / اقتباسات                                      |
| `spacer`            | spacing  | ارتفاع مثل `md`                                      |
| `bottomDock`        | layout   | شريط سفلي من `TemplateBottomNav` من props القسم      |


**إضافة قسم:** `AddSectionDrawer.jsx` — مجموعات مرتبة: layout → content → media → social → spacing؛ الأنواع ذات `allowMultiple: false` تظهر معطّلة إن وُجدت مسبقًا.

**أدوات المفتش (Inspector):** حقول مخصصة لكل نوع في `SectionsPanel`؛ القوالب تستطيع أيضًا استخدام `**DynamicInspector`** مع `editableFields` من السجل.

---

## 9) ثوابت خيارات المحرر

`features/editor/constants.js`:

- `**FONT_OPTIONS**`, `**RADIUS_OPTIONS**`, `**SPACING_OPTIONS**`
- `**LAYOUT_MODE_OPTIONS**`, `**CATEGORY_MODE_OPTIONS**`, `**BOTTOM_NAV_STYLE_OPTIONS**`
- `**TEMPLATE_OPTIONS**`: مُشتق من `TEMPLATE_REGISTRY` مع استبعاد `met a.hidden`
- `**PRESETS**`: لكل قالب منشور — يطبّق `defaultSettings` + ترتيب أقسام قياسي + نصوص افتراضية للـ banner والـ featured

---

## 10) محمّلات الصفحة (Page Loaders)

### 10.1 البنك والواجهات

- `**templates/_shared/loaders/bank.js**`: `LOADER_BANK` — metadata (id, mount, مفاتيح ترجمة، tags).
- `**components/menu/PageLoaderHost.jsx**`: تحميل ديناميكي لكل عرض في `templates/_shared/loaders/views/*.jsx` (`ssr: false`)، مع Fallback أثناء التحميل، ودعم **صوت** Web Audio اختياري (`playLoaderTone`).

### 10.2 الإعدادات في `extras.pageLoader`

الحقول التي يحلّلها `resolvePageLoader` (بعد الدمج مع افتراضيات القالب):

- `id`, `enabled`, `speed` (`snappy`  `smooth`  `slow`)
- `durationMs` (مقيّد تقريبًا 450–2600)
- `intensity` (0.25–1)
- `variant` (`default`  `minimal`  `bold`) — `cloche` يدعم `default` فقط في خريطة المحرر
- `trigger` — في `**resolvePageLoader`** يُثبَّت داخليًا على `**always**` (واجهة المحرر قد تعرض عناصر قديمة لكن القرار النهائي للعزل هنا).
- `frequencyCapSec` — في `**resolvePageLoader**` يُعاد حاليًا إلى `**0**` (تعطيل فترة التهدئة عالميًا) رغم وجود شريط تمرير في الواجهة؛ أي أن السلوك الفعلي قد لا يطابق قيمة الشريط المحفوظة بعد التطبيع في وقت التشغيل.
- `colorMode` (`auto`  `custom`), `customColor`, `showLogo`, `text` (حتى 64 حرفًا), `sound`, `soundStyle` (`soft`  `chime`)

**افتراضيات حسب القالب:** `DEFAULT_LOADER_BY_TEMPLATE` في `bank.js` (مثلاً `bakery` → `bakery-dust`, `futuristic` → `neon-scan`).

### 10.3 واجهة تبويب Motion في المحرر

- حزم جاهزة: `LOADER_PRESETS` (ترحيب فاخر، صامت، مرح، سينمائي).
- فلترة بالوسوم، زر «مفاجأة» يرسم عشوائيًا من البنك المرئي.
- بطاقات اختيار النمط مع معاينات مصغّرة CSS.

---

## 11) المعاينة العامة مقابل المحرر

`MenuRenderer`:

- يدمج `mergeWithTemplateDefaults(resolvedId, raw)` ثم `normalizeMenuSettings`.
- يطبّق `themeStyleFromSettings` على الغلاف.
- `**PageLoaderHost`**: `contained={Boolean(builder || previewMode)}` — المحمّل داخل إطار المحرر وليس بالضرورة full viewport.
- عند عدم `builder` وعدم `hideChrome`: يُجبر الموقع مؤقتًا على locale عربي للقائمة العامة (تأثير جانبي للعرض العام فقط).
- مكوّنات الطلب: `CheckoutModal`, `FloatingCartButton`, `ItemCustomizeSheet`, `TemplateRatingCard` — تُخفى عند `hideChrome` (معاينة خفيفة إن وُجدت).

---

## 12) تبويب المظهر (DesignTab) — خارج المحرر العميق

`DesignTab.jsx` يحفظ مباشرة:

- `primaryColor`, `secondaryColor`, `accentColor`, `logo`, `cover`

مع باليتات جاهزة ومعاينة مصغّرة. **لا يعدّل** `sections` أو `layoutMode` أو المحمّل — ذلك في `**/dashboard/menu/editor`**.

---

## 13) الصلاحيات والاشتراك

- `**lib/permissions.js**`: ميزة `**advanced_editor**` مخصصة لخطة **Pro** — بدونها يُعطّل لوحة التحكم في المحرر (`pointer-events-none`, شفافية) ويُعرض `UpgradeModal` وزر ترقية.
- اختيار قالب Pro: يُفحص بـ `isTemplateAllowed` في صفحة القوالب والمحرر؛ الخادم له سياسة مطابقة (`MenuTemplatePolicy` + `config/menu_templates.php` حسب التقرير الإنجليزي الموجود).

---

## 14) المساحة الإبداعية — ماذا يستطيع صاحب المطعم فعليًا؟

1. **اختيار هوية بصرية جاهزة** من معرض يصفح بالفئة (سريع، مقهى، فاخر، إبداعي).
2. **استبدال القالب كاملاً** مع Preset يعيد ترتيب الأقسام ونصوص العروض الافتراضية.
3. **ضبط العلامة**: لون أساسي + ثانوي + تمييز، خط، نصف قطر، كثافة المسافات، إظهار/إخفاء صور الأصناف.
4. **تغيير تجربة التصفح**: أوضاع شبكة/قائمة/بطاقات مدمجة/خلاصة تطبيق/سكك أفقية؛ أنماط تبويب الفئات بما فيها «الكل» أو المتداخل.
5. **شريط تنقل سفلي** (عند دعم القالب): طفو أو مرسى أو بسيط، مع عناصر قابلة للتفعيل حتى 6.
6. **بناء صفحة**: تفعيل/تعطيل أقسام، إعادة ترتيبها، لافتات متعددة، أكثر من بلوك «مميز»، معرض، شهادات، فواصل، سكك أفقية، navigators إضافية، bottom dock لكل قسم.
7. **الحركة**: إيقاف الحركة لمن يفضل الوضوح، أو تباطؤ/تسريع، انتقال fade للقالب، إبراز القسم أثناء التحرير.
8. **محمّل دخول مميز** لكل علامة — مع صوت اختياري ونص ترحيبي قصير.
9. **حقول خاصة بالقالب** (عند توفرها في `editableFields`): مثل `clay-reveal` (بحث، reveal، سرعة)، أو نصوص الهيرو في قوالب أخرى — عبر `DynamicInspector`.

**حدود الإبداع (تعمد التصميم):**

- `**colorScheme`** ثابت عمليًا على `light` في التطبيع.
- بعض خيارات المحمّل في الواجهة تُ OVERRIDE في `resolvePageLoader` (انظر §10.2).
- القوالب `hidden` لا تظهر في اختيار المستخدم النهائي.
- التعديل الهيكلي العميق يتطلب **Pro** (`advanced_editor`).

---

## 15) مرونة المعمارية (للمطورين)

راجع `docs/TEMPLATE_FLEXIBILITY_ARCHITECTURE.md`: مزيج **config-driven** + **نقاط امتداد للقالب**، primitives مشتركة (`SectionHeaderRow`, `HorizontalRail`, `TemplateBottomNav`), و`renderUniversalSection` كمسار احتياطي موحّد.

---

## 16) جدول مرجعي سريع للملفات


| الموضوع              | الملف                                                                      |
| -------------------- | -------------------------------------------------------------------------- |
| صفحة المحرر          | `app/dashboard/menu/editor/page.jsx`                                       |
| المتجر               | `features/editor/editor.store.js`                                          |
| كتالوج الأقسام       | `features/editor/sectionCatalog.js`                                        |
| لوحة الأقسام         | `features/editor/SectionsPanel.jsx`                                        |
| مفتش ديناميكي        | `features/editor/DynamicInspector.jsx`                                     |
| إضافة قسم            | `features/editor/AddSectionDrawer.jsx`                                     |
| ثوابت الخيارات       | `features/editor/constants.js`                                             |
| تطبيع الإعدادات      | `lib/menuSettings.js`                                                      |
| دمج القالب الافتراضي | `mergeWithTemplateDefaults` في `lib/menuSettings.js`                       |
| السجل                | `templates/registry.js`                                                    |
| عقد الواجهة          | `templates/_shared/propsContract.js`                                       |
| رندر أقسام مشتركة    | `templates/_shared/parts/renderUniversalSection.js`                        |
| محمّلات              | `templates/_shared/loaders/bank.js` + `views/*.jsx` + `PageLoaderHost.jsx` |
| عرض القائمة          | `components/menu/MenuRenderer.jsx`                                         |


---

## 17) خلاصة

محرر القوالب في Safrah ليس «مغيّر ألوان» فقط، بل **منصة تحكم كاملة في تجربة قائمة الويب**: من السجل المركزي للقوالب، مرورًا بتطبيع إعدادات آمن، إلى معاينة هاتف حية، أقسام قابلة للتوسع، حركة، ومحمّلات صفحة غنية — مع فصل واضح بين **تخصيص المظهر السريع** و**المحرر المتقدم (Pro)**. هذا التقرير يغطي المسارات والحقول والسلوك البرمجي الظاهر في الشيفرة الحالية؛ لأي تغيير لاحق في المشروع، راجع الملفات المذكورة أعلاه كمصدر للحقيقة.