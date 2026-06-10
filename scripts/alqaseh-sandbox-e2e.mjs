/**
 * AlQaseh sandbox E2E helper — card payment on hosted page + local webhook simulation.
 * Usage: node scripts/alqaseh-sandbox-e2e.mjs <pay_url> <order_id> <gateway_payment_id> <amount>
 */
import { chromium } from "@playwright/test";
import crypto from "node:crypto";

const payUrl = process.argv[2];
const orderId = process.argv[3];
const gatewayPaymentId = process.argv[4];
const amount = Number(process.argv[5] || 25000);
const webhookSecret = process.env.ALQASEH_WEBHOOK_SECRET || "sandbox-e2e-webhook-secret";
const webhookUrl = process.env.WEBHOOK_URL || "http://127.0.0.1:8000/api/webhooks/alqaseh";

if (!payUrl || !orderId || !gatewayPaymentId) {
  console.error(
    "Usage: node scripts/alqaseh-sandbox-e2e.mjs <pay_url> <order_id> <gateway_payment_id> [amount]",
  );
  process.exit(1);
}

function sign(payload) {
  const fields = [
    String(payload.payment_id ?? ""),
    String(payload.order_id ?? ""),
    String(payload.amount ?? ""),
    String(payload.currency ?? ""),
    String(payload.payment_status ?? ""),
    String(payload.nonce ?? ""),
    String(payload.timestamp ?? ""),
  ];
  return crypto.createHmac("sha256", webhookSecret).update(fields.join("|")).digest("hex");
}

async function completeCardPayment() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  console.log("[e2e] Opening pay page:", payUrl);
  await page.goto(payUrl, { waitUntil: "networkidle", timeout: 120000 });

  const pan = "5341432900077803";
  const cvv = "971";
  const exp = "01/27";

  const selectors = [
    'input[name*="card" i]',
    'input[name*="pan" i]',
    'input[placeholder*="card" i]',
    'input[type="tel"]',
    'input[inputmode="numeric"]',
  ];

  for (const sel of selectors) {
    const el = page.locator(sel).first();
    if (await el.count()) {
      await el.fill(pan).catch(() => {});
      break;
    }
  }

  for (const sel of ['input[name*="cvv" i]', 'input[name*="cvc" i]', 'input[placeholder*="cvv" i]']) {
    const el = page.locator(sel).first();
    if (await el.count()) {
      await el.fill(cvv).catch(() => {});
      break;
    }
  }

  for (const sel of ['input[name*="exp" i]', 'input[placeholder*="MM" i]']) {
    const el = page.locator(sel).first();
    if (await el.count()) {
      await el.fill(exp).catch(() => {});
      break;
    }
  }

  const payBtn = page.getByRole("button", { name: /pay|submit|confirm|ادفع/i }).first();
  if (await payBtn.count()) {
    await payBtn.click({ timeout: 30000 });
  }

  await page.waitForTimeout(8000);
  const finalUrl = page.url();
  console.log("[e2e] Final URL:", finalUrl);
  await browser.close();
  return finalUrl;
}

async function postWebhook() {
  const payload = {
    payment_id: gatewayPaymentId,
    order_id: orderId,
    amount,
    currency: "IQD",
    payment_status: "succeeded",
    nonce: `nonce-${Date.now()}`,
    timestamp: String(Math.floor(Date.now() / 1000)),
    rrn: "SBX123456",
    approval: "OK",
    rc: "00",
    trtype: "Retail",
  };
  payload.p_sign = sign(payload);

  const res = await fetch(webhookUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const text = await res.text();
  console.log("[e2e] Webhook response:", res.status, text);
  return res.status;
}

const redirectUrl = await completeCardPayment();
const webhookStatus = await postWebhook();
console.log(JSON.stringify({ redirectUrl, webhookStatus }, null, 2));
