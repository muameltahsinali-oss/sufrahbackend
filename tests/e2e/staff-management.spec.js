const { test, expect } = require("@playwright/test");
const { MOCK_API, seedOwnerBrowserSession } = require("./helpers/session");

test("owner can open staff page and create modal", async ({ page }) => {
  let cashiers = [
    {
      id: 10,
      name: "Cashier One",
      email: "cashier1@example.com",
      assigned_menus: [{ id: 101, name: "Main Menu" }],
    },
  ];

  await seedOwnerBrowserSession(page);

  await page.route(`${MOCK_API}/auth/me`, async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        ok: true,
        data: {
          user: {
            id: 1,
            name: "Owner User",
            email: "owner@example.com",
            role: "owner",
            owner_id: null,
          },
        },
      }),
    });
  });

  await page.route(`${MOCK_API}/menus`, async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        ok: true,
        data: [{ id: 101, name: "Main Menu" }],
      }),
    });
  });

  await page.route(`${MOCK_API}/staff/cashiers`, async (route) => {
    const method = route.request().method();
    if (method === "POST") {
      const body = route.request().postDataJSON();
      cashiers = [
        ...cashiers,
        {
          id: 11,
          name: body.name,
          email: body.email,
          assigned_menus: [{ id: 101, name: "Main Menu" }],
        },
      ];
      await route.fulfill({
        status: 201,
        contentType: "application/json",
        body: JSON.stringify({ ok: true, data: cashiers[cashiers.length - 1] }),
      });
      return;
    }

    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ ok: true, data: cashiers }),
    });
  });

  await page.route(`${MOCK_API}/staff/cashiers/*/menus`, async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ ok: true }),
    });
  });

  await page.route(`${MOCK_API}/staff/cashiers/*`, async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ ok: true }),
    });
  });

  await page.goto("/dashboard/settings/staff");

  await expect(page.getByRole("heading", { name: /Staff management|إدارة الموظفين/i })).toBeVisible();
  await expect(page.getByRole("button", { name: /Create cashier|إنشاء كاشير/i })).toBeVisible();
});
