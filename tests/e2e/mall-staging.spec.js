const { test, expect } = require("@playwright/test");

const STAGING_API =
  process.env.E2E_STAGING_API_URL || "https://api.tawlah.rest/api";
const PUBLIC_MALL_SLUG = process.env.E2E_MALL_SLUG || "";

test.describe("staging smoke", () => {
  test("API health responds", async ({ request }) => {
    const res = await request.get(`${STAGING_API.replace(/\/api$/, "")}/`);
    expect(res.ok()).toBeTruthy();
    const json = await res.json();
    expect(json?.ok).toBe(true);
  });

  test("landing loads", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { name: /digital menu|قائمة|menu/i }).first()).toBeVisible({
      timeout: 20_000,
    });
  });

  test("food court section visible after deploy", async ({ page }) => {
    test.skip(process.env.E2E_EXPECT_FOOD_COURT !== "1", "Set E2E_EXPECT_FOOD_COURT=1 after frontend deploy");
    await page.goto("/#food-court");
    const foodCourt = page.locator("#food-court");
    await expect(foodCourt).toBeVisible({ timeout: 15_000 });
    await expect(foodCourt.getByText(/food court|مناطق الطعام|مولات/i).first()).toBeVisible();
  });

  test("pricing page loads", async ({ page }) => {
    await page.goto("/pricing");
    await expect(page).toHaveURL(/pricing/);
    await expect(page.locator("body")).toContainText(/IQD|د\.ع|plan|خطة/i);
  });

  test("public mall API returns data when slug configured", async ({ request }) => {
    test.skip(!PUBLIC_MALL_SLUG, "Set E2E_MALL_SLUG to run public mall smoke");
    const res = await request.get(`${STAGING_API}/public/malls/${PUBLIC_MALL_SLUG}`);
    expect([200, 403]).toContain(res.status());
    const json = await res.json();
    if (res.status() === 200) {
      expect(json?.data?.slug || json?.data?.name).toBeTruthy();
    } else {
      expect(json?.code).toBeTruthy();
    }
  });

  test("public mall page renders when slug configured", async ({ page }) => {
    test.skip(!PUBLIC_MALL_SLUG, "Set E2E_MALL_SLUG to run public mall smoke");
    await page.goto(`/mall/${PUBLIC_MALL_SLUG}`);
    await expect(page.locator("body")).not.toContainText(/المول غير موجود|temporarily unavailable/i);
    await expect(page.getByPlaceholder(/ابحث|search/i)).toBeVisible({ timeout: 20_000 });
  });
});
