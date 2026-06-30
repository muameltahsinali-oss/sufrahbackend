# R2 Deployment Checklist — Sufrah / Tawlah

Use this checklist for production cutover. **Do not deploy the backend to production without R2** — Railway disk is ephemeral; every redeploy wipes uploaded images.

---

## Lost images after redeploy (recovery)

If images disappeared after a Railway deploy and URLs look like `https://api.tawlah.rest/storage/safrah/...`:

| Situation | Action |
|-----------|--------|
| No backup of `storage/app/public` | **Cannot recover** old files programmatically. Re-upload logos, covers, items, and banners from the dashboard. |
| DB paths still point at old keys | New uploads overwrite paths automatically — no manual DB edits needed. |
| Old URLs return 404 | Expected until each asset is re-uploaded. `STORAGE_LEGACY_FALLBACK` only helps if the file still exists somewhere. |

`php artisan storage:migrate-to-r2` **does not help** when the Railway container disk was already wiped.

---

## Frontend (Vercel)

- [x] `lib/api/cdnConfig.js` — `NEXT_PUBLIC_CDN_URL`
- [x] `lib/api/assetUrl.js` — R2 keys + `STORAGE_LEGACY_FALLBACK`
- [x] `.env.example` — CDN vars documented
- [x] `UploadsController` / mall uploads wired to `ImageStorageService`
- [ ] Set on Vercel:

```env
NEXT_PUBLIC_CDN_URL=https://cdn.tawlah.rest
STORAGE_LEGACY_FALLBACK=true
```

- [ ] Redeploy frontend after env change

---

## Pre-deploy

- [ ] Cloudflare account with `tawlah.rest` zone
- [ ] R2 bucket `tawlah-assets` created
- [ ] API token generated (read/write)
- [ ] Custom domain `cdn.tawlah.rest` connected + SSL active
- [ ] CORS policy applied on bucket
- [ ] Backup of `storage/app/public` from Railway (if any data still exists)
- [ ] Database backup

---

## Railway (Laravel API)

- [x] `league/flysystem-aws-s3-v3` in `composer.json`
- [x] R2 disk in `config/filesystems.php`
- [x] `config/storage.php` with `UPLOAD_DISK` / `FILESYSTEM_DISK`
- [x] `ImageStorageService`, `ImageUrl`, upload controllers
- [ ] Set env vars (required in production):

```env
FILESYSTEM_DISK=r2
UPLOAD_DISK=r2
R2_ACCOUNT_ID=
R2_ACCESS_KEY_ID=
R2_SECRET_ACCESS_KEY=
R2_BUCKET=tawlah-assets
R2_ENDPOINT=https://ACCOUNT_ID.r2.cloudflarestorage.com
R2_PUBLIC_URL=https://cdn.tawlah.rest
STORAGE_LEGACY_FALLBACK=true
```

- [ ] `composer install` on deploy (includes flysystem-aws-s3-v3)
- [ ] `php artisan config:cache`
- [ ] Test upload on staging / production

---

## DNS

| Record | Value |
|--------|-------|
| CNAME `cdn` | R2 custom domain target (from Cloudflare R2 UI) |

- [ ] DNS propagated — `curl -I https://cdn.tawlah.rest` returns 200/404 (not SSL error)

---

## Migration (optional — only if files still exist on disk)

- [ ] `php artisan storage:migrate-to-r2 --dry-run`
- [ ] Review dry-run output
- [ ] `php artisan storage:migrate-to-r2 --resume`
- [ ] Review `R2_MIGRATION_REPORT.md`
- [ ] Spot-check 10 random restaurants in dashboard + public menu

---

## Verification

- [ ] New logo upload → URL starts with `https://cdn.tawlah.rest/`
- [ ] DB stores object key (not full URL) — preferred
- [ ] **Redeploy API** → previously uploaded image still loads (CDN 200)
- [ ] Legacy `api.tawlah.rest/storage/...` URLs stay 404 until re-uploaded
- [ ] Public menu QR page loads all re-uploaded item images
- [ ] Mall dashboard logo/cover upload works
- [ ] No mixed-content warnings in browser console

---

## Post-cutover (after 30 days)

- [ ] Set `STORAGE_LEGACY_FALLBACK=false` on Railway + Vercel
- [ ] Remove reliance on `storage:link` for new images
- [ ] Monitor R2 dashboard for unexpected egress (should be ~0)

---

## Rollback Plan

If critical issues:

1. Set `UPLOAD_DISK=public` and `FILESYSTEM_DISK=public` on Railway
2. Set `STORAGE_LEGACY_FALLBACK=true`
3. Clear `NEXT_PUBLIC_CDN_URL` temporarily (forces API origin URLs)
4. Redeploy both services

**Note:** Rollback does NOT restore files lost from ephemeral Railway disk — maintain R2 as source of truth after cutover.

---

## Production Readiness Score

| Area | Score |
|------|-------|
| Frontend CDN resolver | ✅ Ready |
| Backend upload → R2 | ✅ Wired (`ImageStorageService`) |
| Flysystem S3/R2 driver | ✅ In composer |
| Cloudflare + Railway env | ⏳ Manual steps required |
| Re-upload legacy content | ⏳ Manual (no backup) |

**Overall:** Code ready — **enable R2 env on Railway + CDN on Vercel before the next backend deploy.**
