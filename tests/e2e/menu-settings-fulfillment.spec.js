const { test, expect } = require("@playwright/test");
const { seedOwnerBrowserSession } = require("./helpers/session");

const MENU_WITH_DELIVERY = {
  id: 42,
  name: "Redcrown",
  slug: "sfr-2",
  template: "cozy-coffee",
  mode: "both",
  settings: {
    fulfillment_methods: { counter_pickup: true, delivery: true, table_service: false },
    delivery: {
      enabled: true,
      governorateIds: ["baghdad"],
      defaultPricing: { baseFee: 3000 },
      zones: [
        {
          id: "z1",
          governorateId: "baghdad",
          neighborhoodId: "baghdad-mansour",
          pricing: { baseFee: 3000 },
        },
      ],
    },
    languages: { enabled: ["ar"], primary: "ar", default: "ar" },
  },
};

function mockOwnerApis(page) {
  const fulfill = async (route, body) =>
    route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(body) });

  return Promise.all([
    page.route("**/api/auth/me", async (route) => {
      await fulfill(route, {
        ok: true,
        data: { user: { id: 1, name: "Owner", email: "o@test.com", role: "owner" } },
      });
    }),
    page.route("**/api/menus", async (route) => {
      if (route.request().method() !== "GET") return route.continue();
      await fulfill(route, { ok: true, data: [MENU_WITH_DELIVERY] });
    }),
    page.route("**/api/menus/42", async (route) => {
      await fulfill(route, { ok: true, data: MENU_WITH_DELIVERY });
    }),
    page.route("**/api/menus/42/categories", async (route) => {
      await fulfill(route, { ok: true, data: [{ id: 1, name: "Drinks" }] });
    }),
    page.route("**/api/menus/42/items", async (route) => {
      await fulfill(route, {
        ok: true,
        data: [{ id: 10, category_id: 1, name: "Latte", price: 5000, available: true }],
      });
    }),
  ]);
}

test("menu settings shows fulfillment methods and delivery zones", async ({ page }) => {
  await seedOwnerBrowserSession(page);
  await page.addInitScript((menu) => {
    window.localStorage.setItem(
      "safrah_active_menu_v2",
      JSON.stringify({ userId: "1", menu }),
    );
  }, MENU_WITH_DELIVERY);
  await mockOwnerApis(page);

  page.on("pageerror", (err) => {
    console.error("PAGE ERROR:", err.message);
  });

  await page.goto("/dashboard/menu/settings");
  await expect(page.getByText("طرق استلام الطلب")).toBeVisible({ timeout: 15000 });
  await expect(page.getByText("توصيل للمنزل")).toBeVisible();
  await expect(page.getByText("مناطق التوصيل").or(page.getByText("Delivery areas"))).toBeVisible();
});
