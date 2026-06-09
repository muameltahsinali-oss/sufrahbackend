const { test, expect } = require("@playwright/test");

const mockApiBase = "http://127.0.0.1:9999/api";

async function waitForMallUi(page) {
  await expect(page.getByPlaceholder("ابحث عن مطعم أو طبق...")).toBeVisible({ timeout: 20_000 });
}

test("public mall page renders restaurants and search filters", async ({ page }) => {
  await page.goto("/mall/test-mall");
  await waitForMallUi(page);
  await expect(page.getByText("مطعم الاختبار")).toBeVisible();

  await page.getByPlaceholder("ابحث عن مطعم أو طبق...").fill("برجر");
  await expect(page.getByText("مطعم الاختبار")).toBeVisible();

  await page.getByPlaceholder("ابحث عن مطعم أو طبق...").fill("لايوجد");
  await expect(page.getByText("لا توجد مطاعم مطابقة لبحثك")).toBeVisible();
});

test("mall QR source param is tracked on landing", async ({ page, request }) => {
  await request.post(`${mockApiBase}/e2e/reset-mall-event`);
  const eventPromise = page.waitForRequest(
    (req) => req.method() === "POST" && req.url().includes("/public/malls/test-mall/events"),
    { timeout: 20_000 },
  );
  await page.goto("/mall/test-mall?source=qr");
  await waitForMallUi(page);
  const eventReq = await eventPromise;
  const body = eventReq.postDataJSON();
  expect(body?.event_type).toBe("mall_view");
  expect(body?.payload?.source).toBe("qr");
});

test("guest order lookup opens from mall bottom nav", async ({ page }) => {
  await page.goto("/mall/test-mall");
  await waitForMallUi(page);
  await page.getByRole("button", { name: "طلباتي" }).click();
  await expect(page.getByText("طلباتي عبر رقم الهاتف")).toBeVisible();
  await page.getByPlaceholder("+9647XXXXXXXX").fill("+9647700000000");
  const ordersResponse = page.waitForResponse(
    (res) => res.url().includes("/public/malls/test-mall/orders") && res.status() === 200,
    { timeout: 15_000 },
  );
  await page.getByRole("button", { name: "عرض الطلبات" }).click();
  await ordersResponse;
  await expect(page.getByText("TRK-001")).toBeVisible({ timeout: 10_000 });
});
