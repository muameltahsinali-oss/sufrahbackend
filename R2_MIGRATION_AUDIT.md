# R2 Migration Audit — Sufrah / Tawlah

> **⏸ مؤجل:** التخزين الحالي على Railway. هذا الملف مرجعي لمرحلة مستقبلية فقط.

**Date:** 2026-06-13  
**Scope:** All image storage, upload, and URL resolution paths  
**Backend repo:** `sufrahlogic` (Laravel) — scaffold added under `backend/` in frontend repo

---

## Executive Summary

| Item | Current state | Target state |
|------|---------------|--------------|
| Production storage | Laravel `public` disk on Railway (ephemeral) | **Cloudflare R2 + cdn.tawlah.rest** |
| URL resolution | `api.tawlah.rest/storage/...` | **cdn.tawlah.rest/{key}** + legacy fallback |
| AI menu photos | Base64 to Gemini (never stored) | **Downscaled 2048px** before Gemini ✅ |
| Placeholder images | External Pexels/Unsplash URLs | Unchanged (CDN URLs stored as strings) |

---

## Upload Endpoints

| Endpoint | Auth | Kind values | Frontend consumer |
|----------|------|-------------|-------------------|
| `POST /menus/{id}/uploads` | Sanctum | `logo`, `cover`, `item`, `category` | `menu.api.js`, `menuAssetUpload.js`, `ItemsTab.jsx`, `DesignTab`, onboarding |
| `POST /v2/mall-dashboard/uploads` | Mall owner | `logo`, `cover` | `mall-dashboard/settings/page.jsx` |
| `POST /api/ai/menu-photo` | Bearer (Vercel) | N/A — not persisted | `MenuPhotoAiLauncher`, `VoiceMenuInputPanel` |
| `POST /api/ai/item-placeholders` | Bearer | N/A — external URLs only | `placeholderImages.server.js` |

**Legacy backend (sufrahlogic):** Likely `UploadController` using `Storage::disk('public')` — replace with `MenuAssetUploadController` + `ImageStorageService`.

---

## Image Fields (Database)

| Model / location | Fields | Format today | Format after R2 |
|------------------|--------|--------------|-----------------|
| `menus.settings` JSON | `logo`, `cover` | `/storage/safrah/...` or URL | `restaurants/{menuId}/logo/{uuid}.webp` |
| `items` | `image` | string URL or path | object key or https CDN URL |
| `categories` | `image` (if column exists) | path | object key |
| `malls` | `logo`, `cover_image` | path | `malls/{id}/...` |
| Menu templates | `settings.logo`, `settings.cover` | via menu settings | same |

**External URLs (unchanged):** Pexels, Unsplash, data URLs — stored as-is; `resolveAssetUrl` passes through.

---

## Frontend Image Consumers

All use `resolveAssetUrl()` from `lib/api/assetUrl.js`:

- All menu templates (`templates/*/Template.jsx`)
- `ItemCustomizePage`, `CheckoutModal`, `CartPage`, `TrackingPage`
- `DynamicInspector.jsx` (visual editor)
- Mall public pages, order tracking
- Tenant/mall dashboard settings

**Central upload helper:** `lib/api/menuAssetUpload.js` → `uploadMenuImage()`

---

## URL Resolution Flow (After Migration)

```
Stored ref in DB: restaurants/42/items/uuid.webp
        ↓
resolveAssetUrl() [frontend] / ImageUrl::resolve() [backend]
        ↓
https://cdn.tawlah.rest/restaurants/42/items/uuid.webp

Legacy ref: /storage/safrah/menus/x/logo.jpg
        ↓
Legacy fallback (if enabled): https://api.tawlah.rest/storage/...
        OR migrate → R2 key
```

---

## AI Image Flows

| Flow | Storage | Change |
|------|---------|--------|
| Image→Menu | Not stored on upload | **2048px JPEG downscale** in `menu-photo/route.js` |
| Placeholders | External CDN URLs in `items.image` | No R2 upload |
| Voice→Menu | Text only | N/A |

---

## Deletion Logic

**Current:** Not visible in frontend repo — backend must call `ImageStorageService::deleteImage()` when items/categories/menus deleted.

**Gap:** Implement cascade delete hooks in sufrahlogic for replaced assets.

---

## Risks

| Risk | Severity | Mitigation |
|------|----------|------------|
| Ephemeral Railway disk data loss | **Critical** | R2 migration + stop using local disk |
| Broken images during migration | High | `STORAGE_LEGACY_FALLBACK=true` |
| Double CDN prefix | Medium | `toStoredAssetRef` strips CDN base |
| SVG upload XSS | Medium | Blocked in `ImageStorageService` + frontend validation |
| DB paths not updated after migrate | High | `storage:migrate-to-r2` updates paths |
| Intervention Image not installed | Low | Fallback to raw upload in service |

---

## Migration Strategy

### Phase 0 — Prep (no user impact)
1. Create R2 bucket + `cdn.tawlah.rest`
2. Set Railway env vars
3. Deploy backend with `FILESYSTEM_DISK=r2` + `STORAGE_LEGACY_FALLBACK=true`
4. Deploy frontend with `NEXT_PUBLIC_CDN_URL`

### Phase 1 — New uploads → R2
- All new uploads via `ImageStorageService`
- DB stores object keys (not full URLs)

### Phase 2 — Migrate legacy
```bash
php artisan storage:migrate-to-r2 --dry-run
php artisan storage:migrate-to-r2 --resume
```

### Phase 3 — Cutover
- Verify CDN serves all assets
- Set `STORAGE_LEGACY_FALLBACK=false` after 30 days
- Remove Railway volume dependency for images

---

## Files Changed (This PR)

### Frontend (sufrahFrontend)
| File | Change |
|------|--------|
| `lib/api/cdnConfig.js` | **New** — CDN base URL |
| `lib/api/assetUrl.js` | R2 URL resolution + legacy fallback |
| `lib/api/menuAssetUpload.js` | Accept `path`/`key` from API |
| `lib/image/resizeServerImage.js` | **New** — AI downscale (sharp) |
| `app/api/ai/menu-photo/route.js` | 2048px downscale before Gemini |
| `.env.example` | CDN env vars |

### Backend scaffold (`backend/` → merge to sufrahlogic)
| File | Purpose |
|------|---------|
| `app/Services/ImageStorageService.php` | Upload/delete/optimize |
| `app/Support/ImageUrl.php` | URL resolver |
| `app/Http/Controllers/Api/MenuAssetUploadController.php` | Menu uploads |
| `app/Http/Controllers/Api/Mall/MallAssetUploadController.php` | Mall uploads |
| `app/Console/Commands/MigrateStorageToR2.php` | Migration command |
| `config/storage.php` | Storage settings |
| `config/filesystems.r2.php` | R2 disk snippet |
| `.env.example` | R2 credentials |

---

## Manual Steps Required

See `CLOUDFLARE_R2_SETUP_GUIDE.md` and `R2_DEPLOYMENT_CHECKLIST.md`.

---

*Measured from sufrahFrontend codebase — June 2026*
