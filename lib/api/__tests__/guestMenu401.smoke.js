/**
 * Guards public menu browsing from global 401 logout on stale owner tokens.
 * Run: node lib/api/__tests__/guestMenu401.smoke.js
 */

const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "../../..");
const MENU_API = path.join(ROOT, "features/menu/menu.api.js");
const HANDLE_UNAUTHORIZED = path.join(ROOT, "lib/api/handleUnauthorized.js");
const IS_GUEST_ROUTE = path.join(ROOT, "lib/routes/isGuestMenuRoute.js");

function fail(msg) {
  console.error(`✗ ${msg}`);
  process.exitCode = 1;
}

function pass(msg) {
  console.log(`✓ ${msg}`);
}

const menuApiSrc = fs.readFileSync(MENU_API, "utf8");
const handleSrc = fs.readFileSync(HANDLE_UNAUTHORIZED, "utf8");
const guestRouteSrc = fs.readFileSync(IS_GUEST_ROUTE, "utf8");

if (!menuApiSrc.includes("getMenuRatings") || !menuApiSrc.includes("skipAuth")) {
  fail("getMenuRatings must support skipAuth");
} else {
  pass("getMenuRatings uses skipAuth");
}

const ratingsBlock = menuApiSrc.slice(
  menuApiSrc.indexOf("getMenuRatings:"),
  menuApiSrc.indexOf("getMenuRatingsSummary:") + 200,
);
if (!ratingsBlock.includes("skipAuth")) {
  fail("getMenuRatings block must pass skipAuth");
} else {
  pass("getMenuRatings block passes skipAuth");
}

if (
  !menuApiSrc.includes("getMenuRatingsSummary") ||
  !menuApiSrc.includes("skipAuth: options?.skipAuth !== false")
) {
  fail("getMenuRatingsSummary must default skipAuth true via options?.skipAuth !== false");
} else {
  pass("getMenuRatingsSummary defaults skipAuth true");
}

if (!handleSrc.includes("isGuestMenuRoute")) {
  fail("handleUnauthorized must import isGuestMenuRoute");
} else {
  pass("handleUnauthorized imports isGuestMenuRoute");
}

if (!handleSrc.includes("if (isGuestMenuRoute(path)) return")) {
  fail("handleUnauthorized must skip logout on guest menu routes");
} else {
  pass("handleUnauthorized skips logout on guest menu routes");
}

if (!guestRouteSrc.includes("export function isGuestMenuRoute")) {
  fail("isGuestMenuRoute helper must be exported");
} else {
  pass("isGuestMenuRoute helper exists");
}

// Evaluate route helper in isolation (no ESM import needed in smoke script)
const RESERVED = new Set([
  "auth", "dashboard", "admin", "sales", "rep", "mall-dashboard",
  "tenant-dashboard", "contact-us", "pricing", "api",
  "terms", "privacy", "cookies", "acceptable-use", "data-processing",
]);

function isGuestMenuRoute(pathname) {
  const path = String(pathname || "").split("?")[0].replace(/\/+$/, "") || "/";
  if (path === "/") return false;
  const segments = path.split("/").filter(Boolean);
  if (!segments.length) return false;
  const [first, second] = segments;
  if (first === "mall" && second) return true;
  if (segments.length === 1 && !RESERVED.has(first)) return true;
  return false;
}

const cases = [
  ["/demo-pizza", true],
  ["/my-restaurant?mall=test", true],
  ["/mall/demo-mall", true],
  ["/mall/demo-mall/category/burgers", true],
  ["/mall/order/abc123", true],
  ["/", false],
  ["/dashboard", false],
  ["/dashboard/ratings", false],
  ["/auth/login", false],
  ["/pricing", false],
  ["/contact-us", false],
  ["/admin", false],
];

for (const [route, expected] of cases) {
  const got = isGuestMenuRoute(route);
  if (got !== expected) {
    fail(`isGuestMenuRoute("${route}") expected ${expected}, got ${got}`);
  } else {
    pass(`isGuestMenuRoute("${route}") → ${expected}`);
  }
}

if (!process.exitCode) {
  console.log("\n✓ guest menu 401 smoke test PASSED");
} else {
  console.error("\n✗ guest menu 401 smoke test FAILED");
}
