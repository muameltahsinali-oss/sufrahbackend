# Sufrah Dashboard Final Review

## Verdict

- Current dashboard quality is good and production-oriented.
- No critical blocker found for a controlled launch.
- Main remaining work is UX consistency, i18n polish, and a few state-safety improvements.

## Findings (By Severity)

### High

- No high-severity defects found in the reviewed dashboard flows.

### Medium

- `app/dashboard/menu/page.jsx`
  - **Issue:** Published share card (`publishUrl`) is stored in local component state and is not reset when active menu changes.
  - **Impact:** User may see/share a stale link/QR after switching menu before publishing again.
  - **Recommendation:** Reset `publishUrl` on `activeMenu?.id` change and recalculate from current menu slug if already available.
- `app/dashboard/menu/items/page.jsx`
  - **Issue:** Item modal submit button uses page `loading` state (list loading) instead of a dedicated `submitting` state.
  - **Impact:** Weak feedback while saving item + increased chance of duplicate submit taps.
  - **Recommendation:** Add `submittingItem` state, disable submit during request, and show loading spinner on save button.
- `app/dashboard/layout.jsx`
  - **Issue:** Sidebar navigation uses raw `<a href>` links.
  - **Impact:** Full page transitions instead of App Router client transitions; slower perceived UX.
  - **Recommendation:** Use Next.js `Link` for nav entries (keep disabled behavior via click guard).

### Low

- `app/dashboard/layout.jsx`
  - **Issue:** Some strings are hardcoded English (`"Staff Management"`, `"Access restricted"`, `"Go to Orders"`, role labels).
  - **Impact:** Inconsistent bilingual UX in Arabic mode.
  - **Recommendation:** Move all hardcoded labels to `lib/i18n/dictionaries.js`.
- `app/dashboard/menu/items/page.jsx`
  - **Issue:** CSV template filename still uses legacy branding (`safrah-import-template.csv`).
  - **Impact:** Minor brand inconsistency after rename to Sufrah.
  - **Recommendation:** Rename to `sufrah-import-template.csv`.
- `app/dashboard/layout.jsx`
  - **Issue:** Dead variable `isLoginRoute` is present but unused.
  - **Impact:** Minor code noise.
  - **Recommendation:** Remove unused variable.

## UX Improvement Suggestions (Next Iteration)

1. Publish flow enhancement
  - After publish, show a compact success toast with direct actions: Copy link, Download QR, Open live menu.
  - Keep share card sticky for the current menu session only.
2. Editor confidence UX
  - Add an explicit “Live synced” / “Preview from draft” badge in editor header.
  - Show small empty-state CTA when categories/items are missing (link to categories/items pages).
3. Dashboard speed + clarity
  - Replace full page nav reload feel by `Link` transitions and preserve scroll position where relevant.
  - Add route-level skeletons for heavy pages (`orders`, `items`, `editor`) to reduce flicker.
4. Plan gating transparency
  - In create/templates/editor, show one consistent “included in your plan” chip for each template.
  - Add one-line explanation under locked template cards (why locked + where to upgrade).
5. Accessibility polish
  - Add keyboard focus-visible styles consistency for all custom buttons.
  - Ensure modal action ordering is consistent (primary action always last in LTR, first in RTL if intended).

## Recommended Quick Wins (1-2 hours)

- Reset stale publish URL on menu switch.
- Add `submittingItem` state in items modal.
- Replace sidebar `<a>` with `Link`.
- Externalize remaining hardcoded dashboard text into i18n dictionary.
- Rename CSV template download filename to Sufrah branding.

## Residual Risk / Test Gap

- Full E2E regression for dashboard flows (menu switch -> publish -> share, item save, role-based nav) was not executed in this review pass.
- Recommended: add/extend Playwright scenario covering these exact dashboard journeys before final launch cut.

