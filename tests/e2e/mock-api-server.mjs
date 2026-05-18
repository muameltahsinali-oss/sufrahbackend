/**
 * Lightweight mock API for Playwright E2E (port 9999).
 * Set NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:9999/api when running dev for e2e.
 */
import http from "node:http";

const PORT = Number(process.env.E2E_MOCK_API_PORT || 9999);
const MENU_ID = 101;
const MENU_SLUG = "e2e-bistro";

/** @type {Array<Record<string, unknown>>} */
const orders = [];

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
  res.writeHead(status, { "Content-Type": "application/json" });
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

  if (req.method === "GET" && path === "/health") {
    return json(res, 200, { ok: true });
  }

  if (req.method === "GET" && path === `/api/menu/${MENU_SLUG}`) {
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
    return json(res, 200, {
      ok: true,
      data: {
        user: {
          id: 1,
          name: "E2E Owner",
          email: "owner@e2e.test",
          role: "owner",
          plan: "pro",
          subscription_status: "active",
        },
      },
    });
  }

  if (req.method === "GET" && path === "/api/menus") {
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

  json(res, 404, { ok: false, message: `Mock route not found: ${req.method} ${path}` });
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`[e2e-mock-api] listening on http://127.0.0.1:${PORT}`);
});
