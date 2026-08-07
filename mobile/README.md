# Tawlah Restaurant App (Capacitor)

غلاف Android لتطبيق إدارة المطعم (مالك + كاشير).

## المتطلبات

1. إضافة نطاق `app.tawlah.rest` لمشروع Vercel (نفس مشروع Next).
2. Android Studio + JDK.
3. Node 20+.

## الإعداد

```bash
cd mobile
npm install
npm run build:web
npx cap add android   # مرة واحدة — يحتاج capacitor.config.json
npm run cap:sync
npm run cap:open
```

`capacitor.config.json` يوجّه WebView إلى:

`https://app.tawlah.rest`

مسارات التطبيق على الويب: `/app/*`

## ملاحظات

- لا تستخدم `next export` داخل APK.
- تحديثات الواجهة تأتي من نشر Vercel (مع فحص `public/app/version.json`).
- Push/FCM و Device Registration API في مرحلة لاحقة (انظر `docs/RESTAURANT_NATIVE_APP_PLAN_AR.md`).
