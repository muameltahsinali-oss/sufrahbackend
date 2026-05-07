# Template Flexibility Architecture

هذا الملف يوثق منطق المرونة الجديد في Safrah templates بعد توسعة النظام المشترك والمحرر.

## 1) الهدف

تمكين كل template يكون مميز فعليًا (وليس مجرد اختلاف ألوان) عبر:

- bottom nav قابل للتخصيص.
- أقسام أفقية (horizontal rails).
- أنماط تصفح categories متعددة.
- layout modes أوسع من `grid/list`.
- قابلية توسيع عبر config-driven + template-specific behaviors.

## 2) المبادئ المعمارية

### 2.1 Hybrid by design

- **Config-driven core**: السلوك العام يعيش في `settings` و`sections.props`.
- **Template extension points**: كل template يقدر يضيف شخصية خاصة بدون كسر العقد العام.

### 2.2 Contract stability

أي template لازم يبقى ملتزم:

- `TemplateProps` القياسية.
- `settings.sections` + `SectionsPipe`.
- `renderUniversalSection(...)` كـ fallthrough.
- builder-safe updates (`updateSectionProps` / `updateSettings`).

## 3) Settings Model (الجديد)

### 3.1 Global settings

تمت إضافة حقول مرونة جديدة في normalization + preview pipeline:

- `layoutMode`:  
  `list | grid | cardscompact | appfeed | horizontalrails`
- `categoryMode`:  
  `tabs | tabswithall | allonly | nested`
- `bottomNav`:
  - `enabled: boolean`
  - `style: floating | docked | minimal`
  - `items[]`: `{ id, label, target, enabled }`

المراجع:
- `lib/menuSettings.js`
- `features/editor/buildPreviewSettings.js`
- `templates/_shared/propsContract.js`

## 4) Shared Primitives

### 4.1 `SectionHeaderRow`

يوحد شكل headers مثل `Popular / See All` مع دعم builder inline.

### 4.2 `HorizontalRail`

قسم أفقي قابل للتمرير لعرض أصناف مختارة أو top items.

### 4.3 `TemplateBottomNav`

شريط تنقل سفلي تفاعلي reusable يدعم active state وأنماط متعددة.

### 4.4 Universal section types

تم توسيع `renderUniversalSection` لدعم:

- `horizontalRail`
- `categoryNavigator`
- `bottomDock`

المرجع:
- `templates/_shared/parts/renderUniversalSection.js`

## 5) Deep Editor Upgrade

## 5.1 Section catalog

تمت إضافة أنواع sections جديدة:

- `horizontalRail`
- `categoryNavigator`
- `bottomDock`

في:
- `features/editor/sectionCatalog.js`

### 5.2 SectionsPanel controls

تمت إضافة inspector bodies متخصصة للتحكم في:

- rail title / max items
- category navigator mode
- bottom dock style + items editing

في:
- `features/editor/SectionsPanel.jsx`

### 5.3 Dynamic inspector extension

تمت إضافة kind جديد:

- `key-value-list`

لاستخدامات object-array controls عند الحاجة.

في:
- `features/editor/DynamicInspector.jsx`

### 5.4 Design tab controls

تمت إضافة تحكم مباشر في:

- `layoutMode`
- `categoryMode`
- `bottomNav` fallback global settings

في:
- `app/dashboard/menu/editor/page.jsx`
- `features/editor/constants.js`

## 6) Template Adoption Matrix

| Template | layoutMode | categoryMode | global bottom nav | universal new types |
|---|---|---|---|---|
| `fast-food-modern` | نعم | نعم | نعم | نعم |
| `fast-food` | نعم | نعم | نعم | نعم |
| `universal` | نعم | نعم | نعم | نعم |
| باقي التمبلتات | افتراضيًا عبر normalize | افتراضيًا عبر normalize | متاح عبر settings | جاهز عند الاستخدام |

## 7) Data Flow

```mermaid
flowchart TD
  editorUI[Editor UI Controls] --> draftState[Editor Draft Settings]
  draftState --> previewBuild[buildPreviewSettings]
  previewBuild --> normalizePass[normalizeMenuSettings]
  normalizePass --> templateRender[Template Render]
  templateRender --> sharedFallback[renderUniversalSection]
  sharedFallback --> finalExperience[Distinct Template Experience]
```

## 8) Guide لإضافة Template مميز

1. التزم بـ contract القياسي.
2. استهلك `layoutMode/categoryMode/bottomNav` بدل hardcoding.
3. استخدم shared primitives أولًا.
4. أي behavior خاص ضعه تحت `extras` أو `section.props`.
5. أضف editable fields عند الحاجة بدل فروع if/else كثيرة.
6. اختبر fallback عندما `sections` فارغة.

## 9) Anti-patterns (لا تستخدم)

- تكرار bottom nav في كل template بدل `TemplateBottomNav`.
- ربط ميزة بوجود builder فقط (كسر runtime).
- hardcoded section assumptions بدون fallback.
- اعتماد كامل على `layout` القديم بدون قراءة `layoutMode`.
- إضافة types جديدة في template واحد بدون دعم editor/catalog.

## 10) ملاحظات توافق رجعي

- `layout` القديم ما زال مدعوم.
- الحقول الجديدة لها defaults آمنة عبر normalization.
- أي template غير محدث سيعمل behavior افتراضي بدون كسر.

