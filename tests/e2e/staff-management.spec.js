const { test, expect } = require("@playwright/test");

const apiBase = "http://127.0.0.1:8000/api";

function seedOwnerAuth(page) {
  return page.addInitScript(() => {
    window.localStorage.setItem("safrah_api_token_v1", "test-token");
    window.localStorage.setItem(
      "safrah_auth_user_v1",
      JSON.stringify({
        id: 1,
        name: "Owner User",
        email: "owner@example.com",
        role: "owner",
        owner_id: null,
      }),
    );
  });
}

test("owner can open staff page and create modal", async ({ page }) => {
  let cashiers = [
    {
      id: 10,
      name: "Cashier One",
      email: "cashier1@example.com",
      assigned_menus: [{ id: 101, name: "Main Menu" }],
    },
  ];

  await seedOwnerAuth(page);

  await page.route(`${apiBase}/auth/me`, async (route) => {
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

  await page.route(`${apiBase}/menus`, async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        ok: true,
        data: [{ id: 101, name: "Main Menu" }],
      }),
    });
  });

  await page.route(`${apiBase}/staff/cashiers`, async (route) => {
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

  await page.route(`${apiBase}/staff/cashiers/*/menus`, async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ ok: true }),
    });
  });

  await page.route(`${apiBase}/staff/cashiers/*`, async (route) => {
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

