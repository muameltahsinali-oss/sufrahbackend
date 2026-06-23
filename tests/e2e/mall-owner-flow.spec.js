const { test, expect } = require("@playwright/test");
const { seedMallOwnerBrowserSession } = require("./helpers/session");

test.describe("mall owner dashboard", () => {
  test.beforeEach(async ({ page }) => {
    await seedMallOwnerBrowserSession(page);
  });

  test("overview loads for mall_owner with onboarding complete", async ({ page }) => {
    await page.goto("/mall-dashboard");
    await expect(page.getByRole("heading", { name: /Welcome back.*مول الاختبار/ })).toBeVisible({
      timeout: 20_000,
    });
    await expect(page.getByRole("link", { name: "Restaurants" }).first()).toBeVisible();
  });

  test("restaurants page lists mall tenants", async ({ page }) => {
    await page.goto("/mall-dashboard/restaurants");
    await expect(page.getByRole("heading", { name: "Mall restaurants" })).toBeVisible({ timeout: 20_000 });
    await expect(page.getByRole("cell", { name: "مطعم الاختبار" })).toBeVisible();
  });
});
