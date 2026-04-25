# Sufrah — Template Editor Report

> تاريخ: 2026-04-09

## 1) الهدف (Product Goal)
صفحة **Template editor** هي نواة “Mini Webflow” للمنيو:
- تبديل القوالب **minimal / modern / luxury** فورياً
- تخصيص التصميم عبر `menu.settings` (ألوان/خط/Radius/Spacing/Layout)
- إدارة الأقسام (Sections): إظهار/إخفاء + ترتيب + إضافة أقسام جديدة
- **Live Preview** بنفس renderer المستخدم للـ Public Menu
- حفظ التغييرات على نفس المنيو (Active menu)

---

## 2) المسار (Route)
- Dashboard: `/dashboard/menu/editor`

الملف:
- `app/dashboard/menu/editor/page.jsx`

---

## 3) الـ Architecture (High-level)
### 3.1 مصدر البيانات (Data Sources)
الصفحة تعتمد على:
- **Active menu** من Zustand: `store/menuContext.js`
- API (Authenticated):
  - `GET /api/menus/{menuId}` لجلب `template` و `settings`
  - `PUT /api/menus/{menuId}` لحفظ `template` و `settings`
- API (Public Preview):
  - `GET /api/menu/{slug}` لجلب:
    - `menu`
    - `categories`
    - `items`

### 3.2 Rendering Stack
يتم بناء الـ preview عبر:
- `components/menu/MenuRenderer.jsx`
  - Resolver: `templates/getTemplateComponent.js`
  - Theme layer: `lib/menuSettings.js`
  - Runtime ordering: `components/menu/useOrderRuntime.js` + `CheckoutModal` + `FloatingCartButton`
- Templates:
  - `templates/minimal/Template.jsx`
  - `templates/modern/Template.jsx`
  - `templates/luxury/Template.jsx`

الهدف: **نفس renderer** يخدم:
- Public menu
- Editor live preview

---

## 4) Data Contract (Template Props Contract)
كل Template يستلم نفس الـ props:
- `menu`: بيانات المنيو
- `categories`: قائمة الأقسام مع items
- `settings`: settings normalized (موجودة داخل `themeStyleFromSettings`)
- `runtime`: state + actions للطلبات (cart/checkout/place order)

هذا يضمن switch سريع للقوالب بدون كسر data shape.

---

## 5) Customization System (menu.settings)
### 5.1 Settings الأساسية (Theme)
مصدرها `menu.settings` ويتم تطبيعها في:
- `lib/menuSettings.js` عبر `normalizeMenuSettings()`

المفاتيح:
- `primaryColor`: لون رئيسي
- `fontFamily`: `system | inter | serif | mono`
- `radius`: `sm | md | lg | xl | 2xl`
- `layout`: `grid | list`
- `showImages`: `true/false`
- `spacing`: `compact | normal | spacious`

### 5.2 تطبيق الثيم (No hardcoded styles)
يتم توليد CSS Variables:
- `--safrah-primary`
- `--safrah-radius`
- `--safrah-space`

مع `fontFamily` inline style.

---

## 6) Sections Pipeline (Future-ready)
### 6.1 Schema
داخل `menu.settings`:
- `schemaVersion: 1`
- `sections: Array<{ id, type, enabled, props? }>`

الأقسام الأساسية:
- `hero`
- `categories`
- `footer`

أقسام إضافية حالياً:
- `banner` (افتراضياً disabled)
- `featuredItems` (افتراضياً disabled)

### 6.2 Banner props
داخل section `type: "banner"`:
- `props.title`
- `props.subtitle`
- `props.ctaLabel`
- `props.ctaHref`

### 6.3 Featured Items props
داخل section `type: "featuredItems"`:
- `props.title`
- `props.itemIds` (array of item ids)
- `props.maxItems`

### 6.4 سلوك التنفيذ
الـ Templates تقرأ `settings.sections` وتقوم بـ:
- filter: `enabled !== false`
- render حسب ترتيب array
- fallback: إذا `sections` غير موجودة → render default order

---

## 7) UI داخل Template Editor
### 7.1 Split Screen
- Left: Controls panel (Cards)
- Right: Live Preview (scrollable)

### 7.2 Controls الموجودة
1) **Template**
- minimal / modern / luxury

2) **Brand**
- Primary color (color picker)
- Font selector
- Radius selector

3) **Layout**
- Layout style: grid/list
- Spacing: compact/normal/spacious
- Toggle images

4) **Sections**
- Toggle لكل section (checkbox)
- Reorder (↑ ↓)
- Add section:
  - `+ Banner`
  - `+ Featured`
- Props editor:
  - Banner settings (title/subtitle/CTA)
  - Featured picker (checkbox list من items)

---

## 8) Save Behavior
زر Save يعمل:
- `PUT /api/menus/{menuId}`
- body:
  - `template`
  - `settings` (المفاتيح الأساسية + `schemaVersion` + `sections`)

ملاحظة: الـ editor لا يحذف مفاتيح settings غير المعروفة، لكنه يركز على keys التي يديرها.

---

## 9) Future Roadmap (Next Step)
النظام مُجهّز لدعم:
- Drag & drop للـ sections (مستقبلاً)
- Custom sections (offers, badges, collections)
- Presets per template (saved blocks)
- Per-section style overrides (مثل background/spacing داخل props)

