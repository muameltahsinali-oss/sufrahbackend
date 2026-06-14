# تقرير إعداد المراقبة — Observability Setup Report

**تاريخ:** 2026-06-14  
**النطاق:** Frontend (Next.js / Vercel)  
**الحالة:** **مُدمَج — يتطلب env vars للتفعيل الكامل**

---

## 1) ما تم تنفيذه

| المكوّن | الملف | الوصف |
|---|---|---|
| Sentry Client | `instrumentation-client.js` | Session Replay + Performance + Router transitions |
| Sentry Server | `sentry.server.config.js` | Exception reporting على SSR/API routes |
| Sentry Edge | `sentry.edge.config.js` | Middleware/proxy errors |
| Instrumentation | `instrumentation.js` | تسجيل runtime + `onRequestError` |
| Error Boundary | `components/observability/AppErrorBoundary.jsx` | يلتقط أخطاء React client |
| Global Error | `app/global-error.jsx` | صفحة root error + Sentry capture |
| Web Vitals | `components/observability/WebVitalsReporter.jsx` | LCP/CLS/INP → Sentry metrics |
| Shared config | `lib/observability/sentryOptions.js` | DSN-aware, env-aware |
| Alerts | `lib/observability/alerts.js` | Discord / Telegram / Email webhooks |
| Next config | `next.config.mjs` | `withSentryConfig` عند وجود `SENTRY_AUTH_TOKEN` |

---

## 2) متغيرات البيئة (Vercel)

### مطلوب للتفعيل الأساسي

```env
NEXT_PUBLIC_SENTRY_DSN=https://xxx@xxx.ingest.sentry.io/xxx
NEXT_PUBLIC_APP_ENV=production
NEXT_PUBLIC_SENTRY_RELEASE=<git-sha-or-version>
```

### اختياري — Performance & Replay

```env
SENTRY_TRACES_SAMPLE_RATE=0.1
SENTRY_REPLAYS_SESSION_SAMPLE_RATE=0
SENTRY_REPLAYS_ON_ERROR_SAMPLE_RATE=1
```

### Source maps (CI/Vercel build)

```env
SENTRY_ORG=your-org
SENTRY_PROJECT=tawlah-frontend
SENTRY_AUTH_TOKEN=<token>
```

### تنبيهات (webhooks)

```env
ALERT_DISCORD_WEBHOOK_URL=
ALERT_TELEGRAM_BOT_TOKEN=
ALERT_TELEGRAM_CHAT_ID=
ALERT_EMAIL_WEBHOOK_URL=
```

---

## 3) سلوك التفعيل

- **بدون `NEXT_PUBLIC_SENTRY_DSN`:** Sentry معطّل — لا تأثير على الإنتاج الحالي.
- **مع DSN فقط:** أخطاء + traces + replay on error.
- **مع DSN + AUTH_TOKEN:** رفع source maps أثناء build.

---

## 4) Backend (مستودع منفصل — توصيات)

| البند | التوصية |
|---|---|
| Laravel Sentry | `sentry/sentry-laravel` على Railway |
| Queue monitoring | Horizon أو Sentry cron monitors |
| Health | `GET /api/health` (موجود ✓) |
| Uptime | UptimeRobot / Better Stack → `tawlah.rest` + `api.tawlah.rest` |
| Logs | Railway log drains → Discord/Sentry |

---

## 5) Trigger alerts

| الحدث | القناة |
|---|---|
| Unhandled exception (frontend) | Sentry → Alert Rules → Discord/Telegram |
| API 5xx spike | Backend Sentry + Railway alerts |
| Build failure | GitHub Actions → Discord webhook |
| Deployment | Vercel deploy notifications |

---

## 6) خطوات التفعيل (15 دقيقة)

1. إنشاء مشروع Sentry لـ `tawlah-frontend`
2. إضافة env vars على Vercel (Production + Preview)
3. إعداد Alert Rule: `level:fatal OR level:error` → Discord
4. Redeploy frontend
5. اختبار: `throw new Error("sentry test")` في preview ثم حذف

---

*Phase 4 — Production Observability*
