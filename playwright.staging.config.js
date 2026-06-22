const { defineConfig, devices } = require("@playwright/test");

const stagingBase = process.env.E2E_STAGING_BASE_URL || "https://www.tawlah.rest";
const stagingApi = process.env.E2E_STAGING_API_URL || "https://api.tawlah.rest/api";

module.exports = defineConfig({
  testDir: "./tests/e2e",
  testMatch: "**/*staging*.spec.js",
  timeout: 45_000,
  expect: { timeout: 10_000 },
  retries: process.env.CI ? 1 : 0,
  use: {
    baseURL: stagingBase,
    trace: "on-first-retry",
    extraHTTPHeaders: {
      Accept: "application/json",
    },
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  metadata: { stagingApi },
});
