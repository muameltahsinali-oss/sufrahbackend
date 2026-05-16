# Twilio WhatsApp OTP Setup Guide

This guide explains how to configure Twilio WhatsApp OTP delivery for the Laravel backend.

## 1) Create a Twilio account

1. Go to [Twilio Console](https://console.twilio.com/) and create an account.
2. Verify your email and phone number.
3. Open your project dashboard in Console.

## 2) Enable WhatsApp (Sandbox or Production)

### Sandbox (development/testing)

1. In Twilio Console, open **Messaging > Try it out > Send a WhatsApp message**.
2. Open the WhatsApp sandbox page.
3. Copy the sandbox join message (example: `join <sandbox-code>`).
4. From your personal WhatsApp number, send that join message to the sandbox WhatsApp number.
5. Keep that number for `TWILIO_WHATSAPP_FROM`.

### Production (real users)

1. Create a Twilio Messaging Service with WhatsApp sender.
2. Connect an approved WhatsApp Business sender (WABA).
3. Complete Meta business verification and display name approval.
4. Use the approved sender in production after Twilio/Meta approval.

## 3) Get required credentials

From Twilio Console:

- **Account SID**: Console dashboard.
- **Auth Token**: Console dashboard (click reveal).
- **WhatsApp sender**:
  - Sandbox: the sandbox WhatsApp number.
  - Production: approved WhatsApp sender number or Messaging Service sender.

Use international E.164 format (example: `+14155238886`).

## 4) Configure Laravel `.env`

In your backend `.env`:

```env
# Option A — Account credentials (simplest)
TWILIO_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=xxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_WHATSAPP_FROM=+14155238886

# Option B — API Key (TWILIO_SID starts with SK…)
# TWILIO_SID=SKxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
# TWILIO_AUTH_TOKEN=<API Key Secret from Twilio Console>
# TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx   # required with SK
```

Then reload config:

```bash
php artisan config:clear
php artisan cache:clear
```

### Railway (Laravel service)

Add the same keys as **Variables** on the **API / sufrahlogic** service (not the Next.js app):

| Variable | Notes |
|----------|--------|
| `TWILIO_SID` | Optional if you use **only** `TWILIO_ACCOUNT_SID` + `TWILIO_AUTH_TOKEN` (both from the same Twilio account). Use `AC…` here with Auth Token, **or** `SK…` (API Key) + Secret + `TWILIO_ACCOUNT_SID`. |
| `TWILIO_ACCOUNT_SID` | **Required** when `TWILIO_SID` starts with `SK…`. May be set alone as `AC…` with `TWILIO_AUTH_TOKEN` if your backend supports the fallback (see repo `AppServiceProvider`). |
| `TWILIO_AUTH_TOKEN` | Account **Auth Token**, or API Key **Secret** if `TWILIO_SID` is `SK…`. |
| `TWILIO_WHATSAPP_FROM` | WhatsApp-enabled sender, E.164, e.g. `+14155238886` (sandbox). |
| `TWILIO_WHATSAPP_OTP_CONTENT_SID` | **Required in production.** Approved Content Template SID (`HX…`) for OTP. |
| `TWILIO_WHATSAPP_OTP_CONTENT_VARIABLE_KEY` | Usually `1` (maps OTP to template placeholder `{{1}}`). |
| `TWILIO_VERIFY_SSL` | `true` in production; `false` only if you must work around SSL CA issues on the host. |

Redeploy after changing variables (or run `php artisan config:clear` if you have shell access).

## 4.1) Create an OTP Content Template (production)

1. Twilio Console → **Messaging** → **Content Template Builder**.
2. Create a template category **Authentication** (OTP / verification code).
3. Example body: `Your verification code is {{1}}` (or Arabic equivalent).
4. Submit for WhatsApp approval and wait until status is **Approved**.
5. Copy the **Content SID** (`HX…`) into `TWILIO_WHATSAPP_OTP_CONTENT_SID`.

Without this, production messages fail with **error 63016** (Undelivered).

## 5) Test sending OTP

1. Make sure your test WhatsApp number joined the sandbox (for sandbox mode).
2. Run backend server.
3. Call endpoint:

```bash
curl -X POST http://127.0.0.1:8000/api/auth/send-otp \
  -H "Content-Type: application/json" \
  -d "{\"phone\":\"+9647701234567\"}"
```

4. Confirm WhatsApp receives: `Your verification code is: 123456` (actual code is random).
5. Complete login by calling `/api/auth/verify-otp` with the code.

## 6) WhatsApp Business approval requirements

For production delivery:

- Meta Business verification is required.
- WhatsApp display name must be approved.
- Message templates may require approval depending on message type/window.
- Sender provisioning can take time; plan for review delays.

## 7) Common errors and fixes

- **401/20003 Authentication Error**  
  SID/Auth token is wrong. Re-copy credentials from Twilio Console and clear Laravel config cache.

- **401 with `/Accounts/SK…` in Twilio logs**  
  You used an **API Key** (`SK…`) as `TWILIO_SID` without passing the main **Account SID** (`AC…`). Set `TWILIO_ACCOUNT_SID=AC…` or switch to `TWILIO_SID=AC…` with the account Auth Token.

- **63015 / sandbox not joined**  
  Recipient has not joined sandbox. Send sandbox join keyword from that recipient number first.

- **Invalid `From` number**  
  Ensure `TWILIO_WHATSAPP_FROM` is a valid WhatsApp-enabled sender and in E.164 format.

- **21608 / permission to send is blocked**  
  Trial account restrictions: verify destination number in Twilio, or upgrade account.

- **429 Too Many Requests**  
  OTP endpoint rate limiting is active (1 request/60s per phone). Wait and retry.

- **63016 — Outside messaging window. Use a Message Template instead**  
  Production WhatsApp cannot deliver free-form OTP text. Create an **Authentication** template in Twilio Console, wait for **Approved**, then set `TWILIO_WHATSAPP_OTP_CONTENT_SID=HX…` on Railway. The backend sends `contentSid` + `contentVariables` when this variable is set.

- **OTP always invalid/expired**  
  Verify server timezone and system clock, and ensure verification happens within 5 minutes.

- **Network/SSL errors**  
  Check firewall/proxy settings and outbound HTTPS connectivity to Twilio API.
