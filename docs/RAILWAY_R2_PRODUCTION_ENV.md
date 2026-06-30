# Railway + Vercel — R2 production environment

Copy these variables into the respective dashboards. **Required** so uploads survive Railway redeploys.

## Railway (`sufrahlogic` / api.tawlah.rest)

```env
FILESYSTEM_DISK=r2
UPLOAD_DISK=r2
R2_ACCOUNT_ID=<from Cloudflare R2 overview>
R2_ACCESS_KEY_ID=<R2 API token>
R2_SECRET_ACCESS_KEY=<R2 API token>
R2_BUCKET=tawlah-assets
R2_ENDPOINT=https://<ACCOUNT_ID>.r2.cloudflarestorage.com
R2_PUBLIC_URL=https://cdn.tawlah.rest
STORAGE_LEGACY_FALLBACK=true
```

After saving variables, trigger a redeploy and confirm `composer install` completes (includes `league/flysystem-aws-s3-v3`).

## Vercel (`sufrahFrontend` / tawlah.rest)

```env
NEXT_PUBLIC_CDN_URL=https://cdn.tawlah.rest
STORAGE_LEGACY_FALLBACK=true
```

Redeploy the frontend after updating env vars.

## Smoke test

1. Upload a test image from the restaurant dashboard.
2. Confirm the response URL starts with `https://cdn.tawlah.rest/`.
3. Open that URL in a browser — expect HTTP 200.
4. Redeploy the Railway service.
5. Confirm the same URL still returns 200.

## Old images

Assets uploaded before R2 was enabled (paths like `safrah/menus/...` served from `api.tawlah.rest/storage/...`) were on ephemeral disk and **cannot be recovered without a backup**. Re-upload affected logos, covers, and item photos manually.

See also: [R2_DEPLOYMENT_CHECKLIST.md](./R2_DEPLOYMENT_CHECKLIST.md)
