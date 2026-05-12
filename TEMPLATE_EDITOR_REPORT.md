# Sufrah — Template Editor Report

> Updated: 2026-05-09 — aligned with `templates/registry.js` and dashboard editor implementation.

## 1) Product goal

The **Template editor** (`/dashboard/menu/editor`) is the visual control surface for the public menu:

- Switch **templates** (from the central registry; Free vs Pro tiers).
- Tune **`menu.settings`**: colors, typography, radius, spacing, layout modes, categories, bottom nav, motion, page loader (`extras.pageLoader`), etc.
- Manage **sections**: visibility, order, drag-and-drop, banner / featured props (when Advanced mode is allowed by plan).
- **Live preview** uses the same **`MenuRenderer`** stack as the public menu.

---

## 2) Routes & files

| Area | Path |
|------|------|
| Editor page | `app/dashboard/menu/editor/page.jsx` |
| Editor state | `features/editor/editor.store.js` |
| Save / preview payload | `features/editor/buildPreviewSettings.js` |
| Constants & presets | `features/editor/constants.js` |
| Template registry | `templates/registry.js` |
| Preview | `components/menu/MenuRenderer.jsx` |
| Client API | `features/menu/menu.api.js` (`GET/PUT /menus/:id`) |
| Permissions (frontend) | `lib/permissions.js` |

Backend:

| Area | Path |
|------|------|
| Menu CRUD | `backend/app/Http/Controllers/Api/MenusController.php` |
| Settings merge | `backend/app/Support/MenuSettingsMerge.php` (replaces whole `sections` / `bottomNav` when sent) |
| Template + plan | `backend/app/Services/MenuTemplatePolicy.php` + `backend/config/menu_templates.php` |
| User tier | `User::effectivePlan()` in `backend/app/Models/User.php` (subscription + plan slug) |

---

## 3) Data flow

1. **Load:** `GET /menus/:id` → hydrate editor store; `GET` categories + items (auth); optional fallback to `GET /menu/:slug` when draft data has no items.
2. **Save:** `PUT /menus/:id` with `{ template, settings }` where `settings` is the output of **`buildPreviewSettings`** (normalized, safe caps).
3. **Preview:** `MenuRenderer` merges live draft via `previewSettings` + `draftSettingsOnly`.

---

## 4) Template registry & plans

- **Single source of truth:** `TEMPLATE_REGISTRY` in `templates/registry.js` — each entry has `id`, `plan` (`free` \| `pro`), `defaultSettings`, optional **`aliases`** for legacy stored ids.
- **Frontend gating:** `isTemplateAllowed()` / `templatesAllowedForPlan()` in `lib/permissions.js` and registry helpers.
- **Backend gating:** `MenuTemplatePolicy` mirrors canonical ids, aliases, and minimum plan (`config/menu_templates.php`). Unknown template ids are rejected; Pro-only templates return **422** if the user’s effective plan is Free.

**Important:** When adding a template in JS, update **`config/menu_templates.php`** so API checks stay aligned.

---

## 5) Settings schema (high level)

Normalized in **`lib/menuSettings.js`** (`normalizeMenuSettings`). Saved payload is shaped by **`buildPreviewSettings`**:

- Theme: `primaryColor`, `secondaryColor`, `accentColor`, `fontFamily`, `radius`, `spacing`, `layout`, `layoutMode`, `categoryMode`, `showImages`, …
- **`sections`:** ordered list `{ id, type, enabled, props? }` — **must replace entirely on save** (server merge strips stale indices via `MenuSettingsMerge`).
- **`bottomNav`:** optional; whole object replaced when present in incoming settings.
- **`extras`:** opaque bag (e.g. `pageLoader`) merged recursively otherwise.

---

## 6) Backend merge behavior

Updates use **deep merge** with exceptions:

- `sections` and `bottomNav` from the client **replace** the stored value when provided (fixes PHP `array_replace_recursive` leaving stale numeric-array rows).

---

## 7) UX notes (editor)

- Sticky toolbar: save, undo/redo, shortcuts (Ctrl/Cmd+S, Z), unsaved indicator, live preview zoom.
- **Leaving the page:** `beforeunload` when dirty; **Back** to menu confirms if unsaved (`editor.leaveConfirm`).
- Advanced editor feature remains **Pro-gated** in the UI (`advanced_editor`); template choice is also enforced on the API.

---

## 8) Production checklist

- [ ] Keep `config/menu_templates.php` in sync when registry changes.
- [ ] Ensure subscriptions + `plans.slug` (`pro` / `free`) populate **`User::effectivePlan()`** for server-side template rules.
- [ ] Run Laravel tests / manual `PUT` checks after changing merge or policy code.

---

## 9) Historical note

Earlier revisions of this document referred to legacy template ids (`minimal` / `modern` / `luxury`). Those map to **`universal`** and related aliases in the current registry only.
