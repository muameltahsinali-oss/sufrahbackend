# R2 Deployment Checklist — Sufrah / Tawlah

> **⏸ مؤجل:** الصور تبقى على Railway حالياً. استخدم هذا الـ checklist عند التفعيل لاحقاً.

Use this checklist for production cutover.

---

## Frontend (Vercel) — prep done 2026-06-23

- [x] `lib/api/cdnConfig.js` — `NEXT_PUBLIC_CDN_URL`
- [x] `lib/api/assetUrl.js` — R2 keys + `STORAGE_LEGACY_FALLBACK`
- [x] `.env.example` — CDN vars documented
- [x] `vercel.json` removed (API on Railway; no experimental backend service)
- [ ] Set `NEXT_PUBLIC_CDN_URL=https://cdn.tawlah.rest` **at cutover only**

---

## Pre-deploy

- [ ] Cloudflare account with `tawlah.rest` zone
- [ ] R2 bucket `tawlah-assets` created
- [ ] API token generated (read/write)
- [ ] Custom domain `cdn.tawlah.rest` connected + SSL active
- [ ] CORS policy applied on bucket
- [ ] Backup of `storage/app/public` from Railway (if any data exists)
- [ ] Database backup

---

## Railway (Laravel API)

- [ ] `composer require league/flysystem-aws-s3-v3 intervention/image-laravel`
- [ ] Merge R2 disk into `config/filesystems.php`
- [ ] Copy `config/storage.php`
- [ ] Deploy `ImageStorageService`, `ImageUrl`, controllers, command
- [ ] Wire routes to `MenuAssetUploadController` / `MallAssetUploadController`
- [ ] Set env vars:

```env
FILESYSTEM_DISK=r2
R2_ACCOUNT_ID=
R2_ACCESS_KEY_ID=
R2_SECRET_ACCESS_KEY=
R2_BUCKET=tawlah-assets
R2_ENDPOINT=https://ACCOUNT_ID.r2.cloudflarestorage.com
R2_PUBLIC_URL=https://cdn.tawlah.rest
STORAGE_LEGACY_FALLBACK=true
```

- [ ] `php artisan config:cache`
- [ ] Test upload on staging

---

## Vercel (Frontend)

- [ ] Set env:

```env
NEXT_PUBLIC_CDN_URL=https://cdn.tawlah.rest
NEXT_PUBLIC_STORAGE_LEGACY_FALLBACK=true
```

- [ ] Deploy frontend with updated `assetUrl.js`
- [ ] Verify menu templates load images from CDN

---

## DNS

| Record | Value |
|--------|-------|
| CNAME `cdn` | R2 custom domain target (from Cloudflare R2 UI) |

- [ ] DNS propagated — `curl -I https://cdn.tawlah.rest` returns 200/404 (not SSL error)

---

## Migration

- [ ] `php artisan storage:migrate-to-r2 --dry-run`
- [ ] Review dry-run output
- [ ] `php artisan storage:migrate-to-r2 --resume`
- [ ] Review `R2_MIGRATION_REPORT.md`
- [ ] Spot-check 10 random restaurants in dashboard + public menu

---

## Verification

- [ ] New logo upload → URL starts with `https://cdn.tawlah.rest/`
- [ ] DB stores object key (not full URL) — preferred
- [ ] Legacy menu still shows old images (fallback works)
- [ ] Public menu QR page loads all item images
- [ ] Mall dashboard logo/cover upload works
- [ ] Image→Menu AI still works (downscaled, not stored)
- [ ] No mixed-content warnings in browser console

---

## Post-cutover (after 30 days)

- [ ] Set `STORAGE_LEGACY_FALLBACK=false` on Railway + Vercel
- [ ] Remove `php artisan storage:link` dependency for images
- [ ] Archive local `storage/app/public` to cold storage
- [ ] Monitor R2 dashboard for unexpected egress (should be ~0)

---

## Rollback Plan

If critical issues:

1. Set `FILESYSTEM_DISK=public` on Railway
2. Set `NEXT_PUBLIC_STORAGE_LEGACY_FALLBACK=true`
3. Clear `NEXT_PUBLIC_CDN_URL` temporarily (forces API origin URLs)
4. Redeploy both services
5. Legacy files on Railway volume still served via `/storage/...`

**Note:** Rollback does NOT restore files lost from ephemeral Railway disk — maintain R2 as source of truth after migration.

---

## Production Readiness Score

| Area | Score |
|------|-------|
| Frontend CDN resolver | ✅ Ready |
| AI downscale | ✅ Ready |
| Backend service scaffold | ⚠️ Merge to sufrahlogic + wire routes |
| Migration command | ⚠️ Test on staging DB |
| Cloudflare manual setup | ⏳ Manual steps required |

**Overall:** **75/100** — ready after backend merge + Cloudflare setup
