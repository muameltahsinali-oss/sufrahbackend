# Features

Domain-oriented modules (editor, menu builder, orders, analytics). **Routes stay in `app/`**; each feature holds:

- `menu/menu.api.js` — REST surface for menus, catalog, uploads, orders, analytics (uses `lib/api/apiClient` `api` object)
- `constants.js` — presets, catalogs
- `hooks/` — feature-specific hooks (optional)
- `components/` — feature-only UI (optional; shared UI remains in `components/`)

This keeps **UI**, **API** (`lib/api`), and **global state** (`store/`) separated while avoiding a big-bang move of every page.
