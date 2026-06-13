import { test, expect } from "@playwright/test";

const MOCK_API = process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:9999/api";

async function setSubscriptionStatus(request, status) {
  await request.post(`${MOCK_API.replace(/\/api$/, "")}/api/e2e/set-subscription-status`, {
    data: { status, reset_usage: true },
  });
}

test.describe("Restaurant subscription trial", () => {
  test.beforeEach(async ({ request }) => {
    await setSubscriptionStatus(request, "trialing");
  });

  test("trialing owner sees public menu", async ({ page }) => {
    await page.goto("/e2e-bistro");
    await expect(page.getByText(/E2E Bistro|Test Burger/i).first()).toBeVisible({ timeout: 15000 });
  });

  test("expired subscription blocks public menu", async ({ page, request }) => {
    await setSubscriptionStatus(request, "expired");
    await page.goto("/e2e-bistro");
    await expect(page.getByText(/temporarily unavailable|غير متاح/i).first()).toBeVisible({
      timeout: 15000,
    });
  });
});
