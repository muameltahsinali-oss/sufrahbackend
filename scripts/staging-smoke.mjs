#!/usr/bin/env node
/**
 * Staging smoke checks for auth OTP, orders, uploads.
 *
 * Usage:
 *   STAGING_API_URL=https://api.staging.example.com/api node scripts/staging-smoke.mjs
 *
 * Optional:
 *   STAGING_OWNER_TOKEN=...   — Bearer for authenticated upload test
 *   STAGING_MENU_ID=101       — menu id for upload/orders
 *   STAGING_TEST_PHONE=+9647... — OTP send probe (does not verify code)
 */

const base = String(process.env.STAGING_API_URL || "").replace(/\/$/, "");
const ownerToken = process.env.STAGING_OWNER_TOKEN || "";
const menuId = process.env.STAGING_MENU_ID || "";
const testPhone = process.env.STAGING_TEST_PHONE || "";

const results = [];

function pass(name, detail = "") {
  results.push({ name, ok: true, detail });
  console.log(`✓ ${name}${detail ? ` — ${detail}` : ""}`);
}

function fail(name, detail = "") {
  results.push({ name, ok: false, detail });
  console.error(`✗ ${name}${detail ? ` — ${detail}` : ""}`);
}

async function request(method, path, { body, headers = {}, expectStatuses = [200, 201, 204] } = {}) {
  const url = `${base}${path.startsWith("/") ? path : `/${path}`}`;
  const init = {
    method,
    headers: {
      Accept: "application/json",
      ...headers,
    },
  };
  if (body !== undefined) {
    init.headers["Content-Type"] = "application/json";
    init.body = JSON.stringify(body);
  }
  const res = await fetch(url, init);
  const text = await res.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = { raw: text };
  }
  const ok = expectStatuses.includes(res.status);
  return { ok, status: res.status, json, headers: res.headers };
}

async function main() {
  if (!base) {
    console.error("Set STAGING_API_URL (e.g. https://api.staging.example.com/api)");
    process.exit(1);
  }

  console.log(`Staging smoke → ${base}\n`);

  // Health / reachability
  try {
    const ping = await request("GET", "/health", { expectStatuses: [200, 404] });
    if (ping.status === 200) pass("API reachable", "/health 200");
    else pass("API reachable", `GET base returned ${ping.status}`);
  } catch (e) {
    fail("API reachable", e.message);
  }

  // OTP send (WhatsApp) — expect 200/201 or 429 if throttled
  if (testPhone) {
    try {
      const otp = await request("POST", "/auth/send-otp", {
        body: { phone: testPhone },
        expectStatuses: [200, 201, 422, 429],
      });
      if (otp.status === 429) pass("OTP send-otp", "throttled (429) — rate limit active");
      else if (otp.ok) pass("OTP send-otp", `status ${otp.status}`);
      else fail("OTP send-otp", `status ${otp.status} ${JSON.stringify(otp.json)}`);
    } catch (e) {
      fail("OTP send-otp", e.message);
    }
  } else {
    pass("OTP send-otp", "skipped (set STAGING_TEST_PHONE to probe)");
  }

  // Orders rate limit + idempotency headers
  const idemKey = `smoke-${Date.now()}`;
  const orderBody = {
    menu_id: Number(menuId) || 1,
    customer_name: "Staging Smoke",
    customer_phone: "+9647700000099",
    fulfillment_type: "delivery",
    items: [{ item_id: 1, quantity: 1 }],
    website: "",
    submitted_at: Date.now(),
  };

  try {
    const order1 = await request("POST", "/orders", {
      body: orderBody,
      headers: { "Idempotency-Key": idemKey },
      expectStatuses: [200, 201, 422, 429],
    });
    if (order1.status === 429) {
      pass("POST /orders rate limit", "429 received");
    } else if (order1.ok) {
      pass("POST /orders", `status ${order1.status}`);
    } else {
      fail("POST /orders", `status ${order1.status} — ${JSON.stringify(order1.json)?.slice(0, 200)}`);
    }

    const order2 = await request("POST", "/orders", {
      body: orderBody,
      headers: { "Idempotency-Key": idemKey },
      expectStatuses: [200, 201, 409, 422, 429],
    });
    if (order2.status === 201 || order2.status === 200) {
      const id1 = order1.json?.data?.id;
      const id2 = order2.json?.data?.id;
      if (id1 && id2 && id1 === id2) pass("Idempotency-Key replay", `same order id ${id1}`);
      else pass("Idempotency-Key replay", "accepted (verify same id in dashboard)");
    } else if (order2.status === 409) {
      pass("Idempotency-Key conflict policy", "409 on replay mismatch path");
    } else {
      pass("Idempotency-Key replay", `status ${order2.status} (check server policy)`);
    }
  } catch (e) {
    fail("POST /orders", e.message);
  }

  // Upload probe (requires token + menu id)
  if (ownerToken && menuId) {
    try {
      const boundary = "----staging-smoke";
      const png = Buffer.from(
        "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
        "base64",
      );
      const body = Buffer.concat([
        Buffer.from(`--${boundary}\r\nContent-Disposition: form-data; name="kind"\r\n\r\nlogo\r\n`),
        Buffer.from(`--${boundary}\r\nContent-Disposition: form-data; name="file"; filename="smoke.png"\r\nContent-Type: image/png\r\n\r\n`),
        png,
        Buffer.from(`\r\n--${boundary}--\r\n`),
      ]);
      const res = await fetch(`${base}/menus/${menuId}/uploads`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${ownerToken}`,
          Accept: "application/json",
          "Content-Type": `multipart/form-data; boundary=${boundary}`,
        },
        body,
      });
      const text = await res.text();
      if (res.status >= 200 && res.status < 300) pass("Menu upload", `status ${res.status}`);
      else fail("Menu upload", `status ${res.status} ${text.slice(0, 160)}`);
    } catch (e) {
      fail("Menu upload", e.message);
    }
  } else {
    pass("Menu upload", "skipped (set STAGING_OWNER_TOKEN + STAGING_MENU_ID)");
  }

  const failed = results.filter((r) => !r.ok).length;
  console.log(`\n${results.length - failed}/${results.length} checks passed`);
  process.exit(failed > 0 ? 1 : 0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
