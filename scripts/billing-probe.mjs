#!/usr/bin/env node
const base = (process.env.STAGING_API_URL || "https://api.tawlah.rest/api").replace(/\/$/, "");

async function req(method, path, { body, token } = {}) {
  const res = await fetch(`${base}${path}`, {
    method,
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = { raw: text.slice(0, 300) };
  }
  return { status: res.status, json };
}

const phone = process.env.PROBE_OWNER_PHONE;
const otp = process.env.OTP_DEV_CODE || "123456";
const email = process.env.PROBE_OWNER_EMAIL;
const password = process.env.PROBE_OWNER_PASSWORD;

let token = null;

if (email && password) {
  const login = await req("POST", "/auth/login", { body: { email, password } });
  token = login.json?.data?.token ?? login.json?.token;
  console.log("login:", login.status, token ? "token ok" : login.json?.message ?? login.json);
} else if (phone) {
  const send = await req("POST", "/auth/send-otp", { body: { phone } });
  console.log("send-otp:", send.status, send.json?.ok ?? send.json?.message);

  const verify = await req("POST", "/auth/verify-otp", { body: { phone, code: otp } });
  token = verify.json?.data?.token ?? verify.json?.token;
  console.log("verify-otp:", verify.status, token ? "token ok" : verify.json);
} else {
  console.error("Set PROBE_OWNER_EMAIL+PROBE_OWNER_PASSWORD or PROBE_OWNER_PHONE");
  process.exit(1);
}

if (!token) process.exit(1);

const plans = await req("GET", "/billing/plans", { token });
console.log("plans:", plans.status, Array.isArray(plans.json?.data) ? `${plans.json.data.length} plans` : plans.json);

const planId = plans.json?.data?.[0]?.id;
if (!planId) {
  console.log("no plan id");
  process.exit(1);
}

const checkout = await req("POST", "/billing/checkout", { token, body: { plan_id: planId } });
console.log("checkout:", checkout.status, checkout.json?.data?.pay_url ? "pay_url ok" : checkout.json);
