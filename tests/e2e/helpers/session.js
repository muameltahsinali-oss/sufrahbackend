const MOCK_API = process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:9999/api";

function seedOwnerBrowserSession(page, userOverrides = {}) {
  return page.addInitScript((user) => {
    window.localStorage.setItem("safrah_api_token_v1", "e2e-test-token");
    window.localStorage.setItem(
      "safrah_auth_user_v1",
      JSON.stringify({
        id: 1,
        name: "Owner User",
        email: "owner@example.com",
        role: "owner",
        owner_id: null,
        plan: "pro",
        subscription_status: "active",
        ...user,
      }),
    );
    document.cookie = "safrah_session_v1=1; Path=/; Max-Age=86400; SameSite=Lax";
    document.cookie = "safrah_role_v1=owner; Path=/; Max-Age=86400; SameSite=Lax";
  }, userOverrides);
}

function seedMallOwnerBrowserSession(page, userOverrides = {}) {
  return page.addInitScript((user) => {
    window.localStorage.setItem("safrah_api_token_v1", "e2e-mall-owner-token");
    window.localStorage.setItem(
      "safrah_auth_user_v1",
      JSON.stringify({
        id: 2,
        name: "Mall Owner",
        email: "mall@example.com",
        role: "mall_owner",
        plan: "mall_basic",
        subscription_status: "active",
        is_entitled: true,
        ...user,
      }),
    );
    document.cookie = "safrah_session_v1=1; Path=/; Max-Age=86400; SameSite=Lax";
    document.cookie = "safrah_role_v1=mall_owner; Path=/; Max-Age=86400; SameSite=Lax";
  }, userOverrides);
}

module.exports = { MOCK_API, seedOwnerBrowserSession, seedMallOwnerBrowserSession };
