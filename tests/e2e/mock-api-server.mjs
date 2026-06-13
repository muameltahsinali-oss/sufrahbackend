/**
 * Lightweight mock API for Playwright E2E (port 9999).
 */
import http from "node:http";

const PORT = Number(process.env.E2E_MOCK_API_PORT || 9999);
const MENU_ID = 101;
const MENU_SLUG = "e2e-bistro";
const TRIAL_DAYS = 14;

/** @type {Array<Record<string, unknown>>} */
const orders = [];

/** @type {Record<string, unknown> | null} */
let lastMallEvent = null;

/** @type {'trialing'|'active'|'expired'} */
let mockSubscriptionStatus = process.env.E2E_SUBSCRIPTION_STATUS || "trialing";
/** @type {Record<string, number>} */
let mockUsage = { ayan: 0, photo_import: 0, voice_import: 0, ai_insight: 0 };

const mockQuotas = {
  starter: { ayan: 100, photo_import: 9, voice_import: 15, ai_insight: 2 },
  growth: { ayan: 300, photo_import: 25, voice_import: 35, ai_insight: 8 },
};

const mockPlans = [
  {
    id: 1,
    slug: "starter",
    name: "Starter",
    price_cents: 26000000,
    currency: "IQD",
    interval: "year",
    is_active: true,
  },
  {
    id: 2,
    slug: "growth",
    name: "Growth",
    price_cents: 39000000,
    currency: "IQD",
    interval: "year",
    is_active: true,
  },
];

function trialEndsAt() {
  const d = new Date();
  d.setDate(d.getDate() + TRIAL_DAYS);
  return d.toISOString();
}

function buildMockUser() {
  const entitled = mockSubscriptionStatus === "trialing" || mockSubscriptionStatus === "active";
  const planSlug = mockSubscriptionStatus === "active" ? "growth" : "starter";
  const quotas = mockQuotas[planSlug];

  return {
    id: 1,
    name: "E2E Owner",
    email: "owner@e2e.test",
    role: "owner",
    plan: planSlug,
    subscription_status: mockSubscriptionStatus,
    is_entitled: entitled,
    trial_ends_at: mockSubscriptionStatus === "trialing" ? trialEndsAt() : null,
    trial_days_left: mockSubscriptionStatus === "trialing" ? TRIAL_DAYS : 0,
    usage: { ...mockUsage },
    quotas,
  };
}

const mockMall = {
  id: 1,
  name: "مول الاختبار",
  slug: "test-mall",
  logo: null,
  cover_image: null,
  categories: [{ id: 1, name: "برجر", slug: "burger" }],
  menus: [
    {
      id: 10,
      name: "مطعم الاختبار",
      slug: "test-restaurant",
      logo: null,
      is_sponsored: false,
      categories: [{ id: 1, name: "برجر", slug: "burger" }],
      operating_status: "open_now",
      operating_status_text: "مفتوح الآن",
    },
  ],
  announcements: [{ id: 1, title: "عرض خاص", body: "خصم 10%" }],
  promotions: [],
  trending_products: [
    {
      id: 100,
      name: "برجر كلاسيك",
      category: { menu: { id: 10, name: "مطعم الاختبار", slug: "test-restaurant" } },
    },
  ],
  settings: { template: "mall-browse", theme_color: "#00A082" },
};

const publishedMenu = {
  ok: true,
  data: {
    menu: {
      id: MENU_ID,
      name: "E2E Bistro",
      slug: MENU_SLUG,
      mode: "online",
      published: true,
      settings: {
        primaryColor: "#111827",
        theme: "light",
        currency: "IQD",
        template: "universal",
        motion: "off",
        extras: { pageLoader: { enabled: false } },
      },
    },
    categories: [
      {
        id: 1,
        name: "Mains",
        items: [
          {
            id: 501,
            name: "Test Burger",
            price: 5,
            available: true,
            description: "E2E menu item",
          },
        ],
      },
    ],
  },
};

function json(res, status, body) {
  res.writeHead(status, {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization, Accept",
  });
  res.end(JSON.stringify(body));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on("data", (c) => chunks.push(c));
    req.on("end", () => {
      try {
        const raw = Buffer.concat(chunks).toString("utf8");
        resolve(raw ? JSON.parse(raw) : {});
      } catch (e) {
        reject(e);
      }
    });
    req.on("error", reject);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || "/", `http://127.0.0.1:${PORT}`);
  const path = url.pathname;

  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization, Accept",
    });
    return res.end();
  }

  if (req.method === "GET" && path === "/health") {
    return json(res, 200, { ok: true });
  }

  if (req.method === "GET" && path === `/api/menu/${MENU_SLUG}`) {
    if (mockSubscriptionStatus === "expired") {
      return json(res, 403, {
        ok: false,
        code: "subscription_expired",
        message: "Subscription required.",
      });
    }
    return json(res, 200, publishedMenu);
  }

  if (req.method === "POST" && path === "/api/orders") {
    try {
      const body = await readBody(req);
      const idempotencyKey = req.headers["idempotency-key"] || req.headers["Idempotency-Key"];
      const order = {
        id: orders.length + 1,
        menu_id: body.menu_id ?? MENU_ID,
        status: "pending",
        customer_name: body.customer_name || "E2E Guest",
        customer_phone: body.customer_phone || "+9647700000001",
        total: 5,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        idempotency_key: idempotencyKey || null,
        items: body.items || [],
      };
      orders.push(order);
      return json(res, 201, { ok: true, data: order });
    } catch {
      return json(res, 400, { ok: false, message: "Invalid JSON" });
    }
  }

  if (req.method === "GET" && path === "/api/auth/me") {
    return json(res, 200, { ok: true, data: { user: buildMockUser() } });
  }

  if (req.method === "GET" && path === "/api/billing/plans") {
    return json(res, 200, { ok: true, data: mockPlans });
  }

  if (req.method === "GET" && path === "/api/billing/usage") {
    return json(res, 200, {
      ok: true,
      data: {
        is_entitled: mockSubscriptionStatus !== "expired",
        usage: mockUsage,
        quotas: mockQuotas.starter,
        effective_plan: "starter",
      },
    });
  }

  if (req.method === "POST" && path === "/api/billing/usage/check") {
    if (mockSubscriptionStatus === "expired") {
      return json(res, 402, { ok: false, code: "subscription_required", message: "Subscription required." });
    }
    try {
      const body = await readBody(req);
      const metric = String(body.metric || "ayan");
      const limit = mockQuotas.starter[metric] ?? 0;
      const used = mockUsage[metric] ?? 0;
      if (used >= limit) {
        return json(res, 429, { ok: false, code: "quota_exceeded", message: "AI quota exceeded." });
      }
      return json(res, 200, { ok: true, data: { allowed: true, metric, used, limit } });
    } catch {
      return json(res, 400, { ok: false, message: "Invalid JSON" });
    }
  }

  if (req.method === "POST" && path === "/api/billing/usage/consume") {
    if (mockSubscriptionStatus === "expired") {
      return json(res, 402, { ok: false, code: "subscription_required", message: "Subscription required." });
    }
    try {
      const body = await readBody(req);
      const metric = String(body.metric || "ayan");
      const limit = mockQuotas.starter[metric] ?? 0;
      mockUsage[metric] = (mockUsage[metric] ?? 0) + 1;
      if (mockUsage[metric] > limit) {
        return json(res, 429, { ok: false, code: "quota_exceeded", message: "AI quota exceeded." });
      }
      return json(res, 200, {
        ok: true,
        data: { metric, used: mockUsage[metric], limit, period_key: "2026-06" },
      });
    } catch {
      return json(res, 400, { ok: false, message: "Invalid JSON" });
    }
  }

  if (req.method === "GET" && path === "/api/menus") {
    if (mockSubscriptionStatus === "expired") {
      return json(res, 402, { ok: false, code: "subscription_expired", message: "Subscription required." });
    }
    return json(res, 200, {
      ok: true,
      data: [
        {
          id: MENU_ID,
          name: "E2E Bistro",
          slug: MENU_SLUG,
          mode: "online",
          settings: publishedMenu.data.menu.settings,
        },
      ],
    });
  }

  if (req.method === "GET" && path === `/api/menus/${MENU_ID}/orders`) {
    return json(res, 200, { ok: true, data: [...orders] });
  }

  if (req.method === "GET" && path === `/api/menus/${MENU_ID}`) {
    return json(res, 200, {
      ok: true,
      data: {
        ...publishedMenu.data.menu,
        categories: publishedMenu.data.categories,
      },
    });
  }

  if (req.method === "GET" && path === `/api/menus/${MENU_ID}/categories`) {
    return json(res, 200, { ok: true, data: publishedMenu.data.categories });
  }

  if (req.method === "GET" && path === `/api/menus/${MENU_ID}/items`) {
    const items = publishedMenu.data.categories.flatMap((c) =>
      (c.items || []).map((item) => ({ ...item, category_id: c.id })),
    );
    return json(res, 200, { ok: true, data: items });
  }

  if (req.method === "GET" && path === "/api/public/malls/test-mall") {
    return json(res, 200, { data: mockMall });
  }

  if (req.method === "POST" && path === "/api/public/malls/test-mall/events") {
    try {
      const body = await readBody(req);
      lastMallEvent = body;
      return json(res, 200, { ok: true, message: "Event tracked successfully." });
    } catch {
      return json(res, 400, { ok: false, message: "Invalid JSON" });
    }
  }

  if (req.method === "GET" && path === "/api/public/malls/test-mall/orders") {
    const phone = url.searchParams.get("phone") || "";
    if (!phone) return json(res, 422, { ok: false, message: "phone required" });
    return json(res, 200, {
      data: [
        {
          id: 1,
          tracking_id: "TRK-001",
          status: "pending",
          restaurant_name: "مطعm الاختبار",
          menu_id: 10,
        },
      ],
    });
  }

  if (req.method === "GET" && path === "/api/e2e/last-mall-event") {
    return json(res, 200, { ok: true, data: lastMallEvent });
  }

  if (req.method === "POST" && path === "/api/e2e/reset-mall-event") {
    lastMallEvent = null;
    return json(res, 200, { ok: true });
  }

  if (req.method === "POST" && path === "/api/e2e/set-subscription-status") {
    try {
      const body = await readBody(req);
      mockSubscriptionStatus = body.status || "trialing";
      if (body.reset_usage) mockUsage = { ayan: 0, photo_import: 0, voice_import: 0, ai_insight: 0 };
      return json(res, 200, { ok: true, status: mockSubscriptionStatus });
    } catch {
      return json(res, 400, { ok: false });
    }
  }

  json(res, 404, { ok: false, message: `Mock route not found: ${req.method} ${path}` });
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`[e2e-mock-api] listening on http://127.0.0.1:${PORT}`);
});
