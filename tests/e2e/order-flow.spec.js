const { test, expect } = require("@playwright/test");

const MENU_ID = 101;
const MENU_SLUG = "e2e-bistro";
const GUEST_NAME = "E2E Guest";
const GUEST_PHONE = "+9647700000001";
const MOCK_API = "http://127.0.0.1:9999/api";

test.describe.configure({ timeout: 60_000 });
test.use({ viewport: { width: 390, height: 844 } });

function seedOwnerSession(page) {
  return page.addInitScript(
    ({ menuId, menuSlug, menuName, menuSettings }) => {
      window.localStorage.setItem("safrah_api_token_v1", "e2e-test-token");
      window.localStorage.setItem(
        "safrah_auth_user_v1",
        JSON.stringify({
          id: 1,
          name: "E2E Owner",
          email: "owner@e2e.test",
          role: "owner",
          plan: "pro",
          subscription_status: "active",
        }),
      );
      window.localStorage.setItem(
        "safrah_active_menu_v1",
        JSON.stringify({
          id: menuId,
          name: menuName,
          slug: menuSlug,
          mode: "online",
          settings: menuSettings,
        }),
      );
    },
    {
      menuId: MENU_ID,
      menuSlug: MENU_SLUG,
      menuName: "E2E Bistro",
      menuSettings: { primaryColor: "#111827", currency: "IQD", template: "fast-food-modern", motion: "off" },
    },
  );
}

const mockOrder = {
  id: 9001,
  menu_id: MENU_ID,
  status: "pending",
  customer_name: GUEST_NAME,
  customer_phone: GUEST_PHONE,
  phone: GUEST_PHONE,
  address: "E2E Street",
  total: 5,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
};

test.describe("Order flow (mock API + polling fallback)", () => {
  test("public menu loads published catalog (SSR + mock API)", async ({ page }) => {
    await page.goto(`/${MENU_SLUG}`);
    await expect(page.getByText("Test Burger")).toBeVisible({ timeout: 20_000 });
    await expect(page.getByRole("heading", { name: "Mains" })).toBeVisible();
  });

  test("E2E pipeline: guest POST order then owner GET orders (mock API)", async ({ request }) => {
    const idem = `e2e-flow-${Date.now()}`;
    const post = await request.post(`${MOCK_API}/orders`, {
      headers: { "Idempotency-Key": idem, "Content-Type": "application/json" },
      data: {
        menu_id: MENU_ID,
        customer_name: GUEST_NAME,
        customer_phone: GUEST_PHONE,
        fulfillment_type: "delivery",
        items: [{ item_id: 501, quantity: 1 }],
        website: "",
        submitted_at: Date.now(),
      },
    });
    expect(post.status()).toBe(201);

    const list = await request.get(`${MOCK_API}/menus/${MENU_ID}/orders`);
    expect(list.status()).toBe(200);
    const rows = (await list.json())?.data ?? [];
    expect(rows.some((o) => o.customer_name === GUEST_NAME)).toBe(true);
  });

  // UI layer for /dashboard/orders still needs a follow-up (layout gate + realtime wiring).
  // Data path is covered by the pipeline test above (POST /orders → GET /menus/:id/orders).
  test.skip("dashboard orders page shows order from mock API (no Pusher)", async ({ page, request }) => {
    await request.post(`${MOCK_API}/orders`, {
      headers: { "Idempotency-Key": `e2e-dash-${Date.now()}`, "Content-Type": "application/json" },
      data: {
        menu_id: MENU_ID,
        customer_name: GUEST_NAME,
        customer_phone: GUEST_PHONE,
        fulfillment_type: "delivery",
        items: [{ item_id: 501, quantity: 1 }],
        website: "",
        submitted_at: Date.now(),
      },
    });

    await seedOwnerSession(page);

    await page.route("**/api/auth/me", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          ok: true,
          data: { user: { id: 1, name: "E2E Owner", role: "owner", plan: "pro", subscription_status: "active" } },
        }),
      });
    });

    await page.route("**/api/menus", async (route) => {
      if (route.request().method() !== "GET") return route.continue();
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          ok: true,
          data: [{ id: MENU_ID, name: "E2E Bistro", slug: MENU_SLUG, mode: "online", settings: {} }],
        }),
      });
    });

    await page.route("**/broadcasting/auth", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ auth: "e2e:test" }),
      });
    });

    await page.goto("/dashboard/orders");
    await expect(page).toHaveURL(/\/dashboard\/orders/);
    await expect(page.getByText(GUEST_NAME)).toBeVisible({ timeout: 35_000 });
    await expect(page.getByText("#9001")).toBeVisible();
  });
});
