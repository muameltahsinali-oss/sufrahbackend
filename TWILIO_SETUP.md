# Twilio OTP Setup Guide (Verify + WhatsApp)

This guide explains how to configure **Twilio Verify** for OTP on the Laravel backend (`sufrahlogic`).

## Recommended: Twilio Verify Service (production)

Twilio generates and validates the code. You do **not** need WhatsApp Content Templates (`HX…`) when Verify is enabled.

### 1) Create a Verify Service

1. Open [Twilio Console](https://console.twilio.com/) → **Verify** → **Services**.
2. Create a service (e.g. `tawlah`) and copy the **Service SID** (`VA…`).
3. Open the **WhatsApp** tab on that service and connect your WhatsApp sender / Messaging integration.
4. Optional: set **Branded Sender ID** on the General tab (shown in the message header).

### 2) Credentials

From Twilio Console (dashboard):

- **Account SID** (`AC…`)
- **Auth Token** (or API Key `SK…` + Secret + `TWILIO_ACCOUNT_SID`)

### 3) Railway / `.env` (Laravel API)

```env
TWILIO_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=xxxxxxxxxxxxxxxxxxxxxxxxxxxx

# Twilio Verify (preferred)
TWILIO_VERIFY_SERVICE_SID=VAxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_VERIFY_CHANNEL=whatsapp

TWILIO_VERIFY_SSL=true
```

| Variable | Notes |
|----------|--------|
| `TWILIO_VERIFY_SERVICE_SID` | **Required** for Verify mode. Service SID from Console (`VA…`). |
| `TWILIO_VERIFY_CHANNEL` | Keep `whatsapp` (app sends OTP via WhatsApp only). |
| `TWILIO_SID` / `TWILIO_AUTH_TOKEN` | Account credentials (or API Key — see below). |
| `TWILIO_ACCOUNT_SID` | Required when `TWILIO_SID` is an API Key (`SK…`). |
| `TWILIO_VERIFY_SSL` | `true` in production. |

**Not needed with Verify:** `TWILIO_WHATSAPP_OTP_CONTENT_SID`, `TWILIO_WHATSAPP_FROM` (Verify manages delivery).

Then reload config:

```bash
php artisan config:clear
php artisan cache:clear
```

Redeploy the Railway service after changing variables.

### 4) API Key auth (`SK…`)

```env
TWILIO_SID=SKxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=<API Key Secret>
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_VERIFY_SERVICE_SID=VAxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_VERIFY_CHANNEL=whatsapp
```

## Legacy fallback: Messaging API + Content Template

If `TWILIO_VERIFY_SERVICE_SID` is **empty**, the backend falls back to **Messages API**:

- Sandbox: free-form body + `TWILIO_WHATSAPP_FROM` (recipient must join sandbox).
- Production: set `TWILIO_WHATSAPP_OTP_CONTENT_SID=HX…` (approved Authentication template).

```env
TWILIO_WHATSAPP_FROM=+14155238886
TWILIO_WHATSAPP_OTP_CONTENT_SID=HXxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_WHATSAPP_OTP_CONTENT_VARIABLE_KEY=1
```

## Test OTP

```bash
curl -X POST https://YOUR-API/api/auth/send-otp \
  -H "Content-Type: application/json" \
  -d "{\"phone\":\"+9647701234567\"}"
```

Then:

```bash
curl -X POST https://YOUR-API/api/auth/verify-otp \
  -H "Content-Type: application/json" \
  -d "{\"phone\":\"+9647701234567\",\"code\":\"123456\",\"name\":\"Test Owner\"}"
```

(Use the code received on WhatsApp; for new owners include `name`.)

## Common errors

| Symptom | Fix |
|--------|-----|
| **401 / 20003** | Wrong SID or Auth Token. Use `AC…` + token, or `SK…` + secret + `TWILIO_ACCOUNT_SID`. |
| **401 with `/Accounts/SK…`** | Set `TWILIO_ACCOUNT_SID=AC…` when using API Key as `TWILIO_SID`. |
| **502 Failed to send OTP** | Verify service missing WhatsApp channel, or number not allowed on trial. |
| **Invalid verification code** | Wrong code, expired (>10 min Twilio / 5 min app record), or too many attempts. |
| **429** | App rate limit (default: 1 OTP send per phone per 60s). Disable temporarily with `OTP_RATE_LIMIT_ENABLED=false` on Railway, then redeploy / `config:clear`. |
| **63016** (legacy only) | Use Verify (`VA…`) or an approved `HX…` template. |
| **60242** | WhatsApp Authentication template not approved for the locale. See checklist below. |

## WhatsApp-only Verify checklist (fix 60242)

1. **Verify → Services → your service → WhatsApp** — connect your WhatsApp Business sender ([BYO](https://www.twilio.com/docs/verify/whatsapp/byo)).
2. **Messaging → Content Template Builder** — **Authentication** templates; submit English and Arabic; wait until **Approved**.
3. Railway: `TWILIO_VERIFY_CHANNEL=whatsapp`, `TWILIO_VERIFY_SERVICE_SID=VA…`.
4. Until Arabic is approved: `TWILIO_VERIFY_LOCALE=en` (still WhatsApp, English template).

## Frontend

No changes required. The app uses `POST /api/auth/send-otp` and `POST /api/auth/verify-otp` as before.
