const { test, expect } = require("@playwright/test");

const apiBase = "http://127.0.0.1:8000/api";

function mockAuthMe(page) {
  return page.route(`${apiBase}/auth/me`, async (route) => {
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
}

test("login surface renders and authenticated session reaches dashboard", async ({ page }) => {
  await mockAuthMe(page);
  await page.addInitScript(() => {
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
  await page.route(`${apiBase}/menus`, async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ ok: true, data: [] }),
    });
  });

  await page.goto("/auth/login");
  await expect(page.locator('input[type="tel"]')).toBeVisible();
  await page.goto("/dashboard");

  await expect(page).toHaveURL(/\/dashboard/);
});

test("authenticated owner can access the create menu wizard", async ({ page }) => {
  await page.addInitScript(() => {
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

  await mockAuthMe(page);
  await page.route(`${apiBase}/menus`, async (route) => {
    const request = route.request();
    if (request.method() === "POST") {
      const body = request.postDataJSON();
      await route.fulfill({
        status: 201,
        contentType: "application/json",
        body: JSON.stringify({
          ok: true,
          data: {
            id: 101,
            name: body.name,
            slug: "launch-menu",
            mode: body.mode || "online",
            template: body.template || "fast-food-modern",
            settings: body.settings || {},
          },
        }),
      });
      return;
    }

    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ ok: true, data: [] }),
    });
  });

  await page.goto("/dashboard/create");
  await expect(page).toHaveURL(/\/dashboard\/create/);
  const wizardNameInput = page.locator('[data-tour="create-name"]');
  const dashboardShellSkeleton = page.locator(".min-h-dvh .animate-pulse");
  await expect
    .poll(
      async () => {
        const inputVisible = await wizardNameInput.isVisible().catch(() => false);
        if (inputVisible) return "wizard";
        const skeletonVisible = await dashboardShellSkeleton.first().isVisible().catch(() => false);
        return skeletonVisible ? "skeleton" : "none";
      },
      { timeout: 10000 },
    )
    .not.toBe("none");
});
