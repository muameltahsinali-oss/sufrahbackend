# Android app host

Primary (when DNS is live): `https://app.tawlah.rest/app`  
Current fallback (DNS for app.tawlah.rest is still NXDOMAIN): `https://www.tawlah.rest/app`

## Enable app.tawlah.rest
1. In Vercel project domains: add `app.tawlah.rest`
2. At DNS provider: CNAME `app` → `cname.vercel-dns.com` (or the value Vercel shows)
3. Update `mobile/capacitor.config.json` → `server.url` to `https://app.tawlah.rest/app`
4. Rebuild APK: `npm run apk:debug`

## FCM (push)
1. Create Firebase project + Android app `rest.tawlah.app`
2. Download `google-services.json` into `mobile/android/app/`
3. Set backend env `FCM_SERVER_KEY=...` (legacy server key) on Railway
4. Run migration `devices` table
5. Rebuild APK
