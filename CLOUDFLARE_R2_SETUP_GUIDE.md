# Cloudflare R2 Setup Guide — Sufrah / Tawlah

> **⏸ مؤجل:** لا تُنفَّذ هذه الخطوات حتى يُعتمد ترحيل R2 رسمياً.

**Target CDN:** `https://cdn.tawlah.rest`  
**Bucket name (recommended):** `tawlah-assets`

---

## 1. Create Cloudflare Account

1. Go to [https://dash.cloudflare.com/sign-up](https://dash.cloudflare.com/sign-up)
2. Add your domain `tawlah.rest` if not already on Cloudflare DNS

---

## 2. Create R2 Bucket

1. Dashboard → **R2 Object Storage** → **Create bucket**
2. Name: `tawlah-assets`
3. Location: choose closest to users (e.g. **Automatic** or Middle East if available)
4. Storage class: **Standard**

---

## 3. Generate API Token

1. R2 → **Manage R2 API Tokens** → **Create API Token**
2. Permissions: **Object Read & Write** on `tawlah-assets`
3. Copy:
   - Access Key ID → `R2_ACCESS_KEY_ID`
   - Secret Access Key → `R2_SECRET_ACCESS_KEY`
4. Account ID (R2 overview page) → `R2_ACCOUNT_ID`
5. Endpoint: `https://<ACCOUNT_ID>.r2.cloudflarestorage.com` → `R2_ENDPOINT`

---

## 4. Custom Domain — cdn.tawlah.rest

1. R2 → bucket `tawlah-assets` → **Settings** → **Custom Domains**
2. **Connect Domain** → enter `cdn.tawlah.rest`
3. Cloudflare adds DNS records automatically if zone is on Cloudflare
4. Wait for SSL provisioning (usually minutes)

**Manual DNS (if needed):**

| Type | Name | Target |
|------|------|--------|
| CNAME | `cdn` | `<bucket-custom-domain-target from R2 UI>` |

Set `R2_PUBLIC_URL=https://cdn.tawlah.rest`

---

## 5. CORS Configuration

R2 bucket → **Settings** → **CORS policy**:

```json
[
  {
    "AllowedOrigins": [
      "https://tawlah.rest",
      "https://www.tawlah.rest",
      "http://localhost:3000",
      "http://127.0.0.1:3000",
      "http://localhost:5173"
    ],
    "AllowedMethods": ["GET", "HEAD", "PUT", "POST"],
    "AllowedHeaders": ["*"],
    "ExposeHeaders": ["ETag"],
    "MaxAgeSeconds": 3600
  }
]
```

---

## 6. Cache Headers

Set on upload (already in `ImageStorageService`):

```
Cache-Control: public, max-age=31536000, immutable
```

Optional Cloudflare **Cache Rules** for `cdn.tawlah.rest/*`:

- Edge TTL: 1 month
- Browser TTL: 1 year
- Respect origin Cache-Control: Yes

---

## 7. Laravel Configuration (Railway)

Add to Railway service env:

```env
FILESYSTEM_DISK=r2
R2_ACCOUNT_ID=your_account_id
R2_ACCESS_KEY_ID=...
R2_SECRET_ACCESS_KEY=...
R2_BUCKET=tawlah-assets
R2_ENDPOINT=https://<ACCOUNT_ID>.r2.cloudflarestorage.com
R2_PUBLIC_URL=https://cdn.tawlah.rest
STORAGE_LEGACY_FALLBACK=true
```

Install dependencies in sufrahlogic:

```bash
composer require league/flysystem-aws-s3-v3 "^3.0"
composer require intervention/image-laravel "^1.0"
```

Merge `config/filesystems.r2.php` disk into `config/filesystems.php`.

---

## 8. Vercel Configuration (Frontend)

```env
NEXT_PUBLIC_CDN_URL=https://cdn.tawlah.rest
NEXT_PUBLIC_STORAGE_LEGACY_FALLBACK=true
```

Redeploy frontend after setting env vars.

---

## 9. Verify

```bash
# Upload test via API
curl -X POST https://api.tawlah.rest/api/menus/{id}/uploads \
  -H "Authorization: Bearer TOKEN" \
  -F "kind=logo" \
  -F "file=@logo.png"

# Response should include:
# "path": "restaurants/12/logo/uuid.webp"
# "url": "https://cdn.tawlah.rest/restaurants/12/logo/uuid.webp"

# Open CDN URL in browser — image loads
```

---

## 10. Migrate Legacy Files

```bash
php artisan storage:migrate-to-r2 --dry-run
php artisan storage:migrate-to-r2 --resume
```

Report: `R2_MIGRATION_REPORT.md` (generated in backend root)

---

## Cost Estimate (R2)

| Item | Price |
|------|-------|
| Storage | $0.015/GB/month |
| Egress | **$0** |
| Class B reads | $0.36/million |
| Free tier | 10 GB storage, 10M reads/month |

At 100 restaurants (~2 GB images): **~$0–3/month** vs Railway egress **~$15–50/month**.

---

*See also: `R2_DEPLOYMENT_CHECKLIST.md`, `R2_MIGRATION_AUDIT.md`*
