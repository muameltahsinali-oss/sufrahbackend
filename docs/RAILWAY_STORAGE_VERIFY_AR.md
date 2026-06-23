# تقرير تخزين Railway — 2026-06-23

## الفحوصات الآلية

| الفحص | النتيجة |
|-------|---------|
| `GET https://api.tawlah.rest/api/health` | **200** — API حي |
| `HEAD https://api.tawlah.rest/storage/` | **404** — جذر `/storage` فارغ (طبيعي بدون ملف محدد) |

## الاستنتاج

- الـ API على Railway يستجيب بشكل طبيعي.
- روابط الصور تُبنى عبر `resolveAssetUrl` → `https://api.tawlah.rest/storage/...`.
- **خطر ephemeral disk:** إذا فُقدت الصور بعد redeploy، راجع `php artisan storage:link` في Railway (انظر `DEPLOY_CHECKLIST.md` §1) وارفع أولوية cutover R2.

## تحقق يدوي موصى به (يتطلب توكن مالك)

```bash
STAGING_API_URL=https://api.tawlah.rest/api \
STAGING_OWNER_TOKEN=<bearer> \
STAGING_MENU_ID=<menu_id> \
node scripts/staging-smoke.mjs
```

بعد رفع شعار أو صنف:

1. افتح الرابط المُرجَع في المتصفح.
2. أعد deploy على Railway.
3. تأكد أن الرابط ما زال يعمل — إن لم يعمل، جدول cutover R2 (`R2_DEPLOYMENT_CHECKLIST.md`).

## R2 cutover

**مؤجل** — التحضير في الفرونت جاهز:

- `lib/api/cdnConfig.js`
- `lib/api/assetUrl.js` يدعم `NEXT_PUBLIC_CDN_URL` + `STORAGE_LEGACY_FALLBACK`
- `vercel.json` حُذف (API منفصل على Railway)

الخطوة التالية عند القرار: bucket + `cdn.tawlah.rest` + `FILESYSTEM_DISK=r2` على sufrahlogic — انظر `CLOUDFLARE_R2_SETUP_GUIDE.md`.
