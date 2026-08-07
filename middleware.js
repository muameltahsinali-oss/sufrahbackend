import { NextResponse } from "next/server";
import { ROLE_COOKIE_NAME, SESSION_COOKIE_NAME } from "./lib/authCookie";
import { isRestaurantAppHost } from "./lib/appEnv/detectHost";

const PROTECTED_PREFIXES = [
  { prefix: "/app", login: "/app/login", roles: ["owner", "cashier"] },
  { prefix: "/dashboard", login: "/auth/login", roles: ["owner", "cashier", "platform_admin", "sales_rep", "sales_manager"] },
  { prefix: "/sales", login: "/auth/login", roles: ["sales_manager", "platform_admin"] },
  { prefix: "/rep", login: "/auth/login", roles: ["sales_rep", "platform_admin"] },
  { prefix: "/reseller", login: "/auth/reseller-login", roles: ["reseller", "platform_admin"] },
  { prefix: "/admin", login: "/auth/admin-login", roles: ["platform_admin"] },
  { prefix: "/mall-dashboard", login: "/auth/login", roles: ["mall_owner", "platform_admin"] },
  { prefix: "/tenant-dashboard", login: "/auth/login", roles: ["owner", "platform_admin"] },
];

/** Paths that must never stay open inside the restaurant native/app surface. */
const APP_SURFACE_BLOCKED_PREFIXES = [
  "/admin",
  "/sales",
  "/rep",
  "/reseller",
  "/mall-dashboard",
  "/tenant-dashboard",
  "/dashboard",
  "/auth",
  "/pricing",
  "/contact",
  "/contact-us",
  "/templates",
  "/cookies",
  "/privacy",
  "/terms",
  "/data-processing",
];

function isProtectedPath(pathname) {
  return PROTECTED_PREFIXES.find(
    ({ prefix }) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

function redirectToApp(request, pathname = "/app") {
  const url = request.nextUrl.clone();
  url.pathname = pathname;
  url.search = "";
  return NextResponse.redirect(url);
}

/**
 * Detect Capacitor / restaurant-app WebView via custom header or known app host.
 * Capacitor does not always send a unique UA; host + referer path /app cover www interim.
 */
function isAppSurfaceRequest(request, host) {
  if (isRestaurantAppHost(host)) return true;
  const cap = request.headers.get("x-capacitor") || request.headers.get("x-tawlah-app");
  if (cap) return true;
  const referer = request.headers.get("referer") || "";
  try {
    if (referer) {
      const refUrl = new URL(referer);
      if (refUrl.pathname === "/app" || refUrl.pathname.startsWith("/app/")) return true;
    }
  } catch {
    /* ignore */
  }
  return false;
}

export function middleware(request) {
  const { pathname } = request.nextUrl;
  const host = request.headers.get("host") || "";
  const onAppHost = isRestaurantAppHost(host);
  const onAppSurface = isAppSurfaceRequest(request, host);

  // Keep /app tree intact; never treat it as marketing.
  if (pathname === "/app" || pathname.startsWith("/app/")) {
    // fall through to auth gates below
  } else if (onAppHost || onAppSurface) {
    if (pathname === "/" || pathname === "") {
      return redirectToApp(request, "/app");
    }
    if (
      APP_SURFACE_BLOCKED_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`))
    ) {
      const toLogin = pathname.startsWith("/auth/");
      return redirectToApp(request, toLogin ? "/app/login" : "/app");
    }
    // Any other non-API page on app host → shell
    if (
      onAppHost &&
      !pathname.startsWith("/api") &&
      !pathname.startsWith("/_next") &&
      pathname !== "/favicon.ico" &&
      !pathname.startsWith("/logos") &&
      !pathname.startsWith("/favicon")
    ) {
      return redirectToApp(request, "/app");
    }
  }

  // Public app auth / offline / version
  if (pathname === "/app/login" || pathname.startsWith("/app/login/")) {
    return NextResponse.next();
  }
  if (pathname === "/app/offline") {
    return NextResponse.next();
  }
  if (pathname === "/app/version.json" || pathname.startsWith("/app/version.json")) {
    return NextResponse.next();
  }

  const match = isProtectedPath(pathname);
  if (!match) return NextResponse.next();

  if (match.prefix === "/app" && (pathname === "/app/login" || pathname.startsWith("/app/login/"))) {
    return NextResponse.next();
  }

  const hasSession = request.cookies.get(SESSION_COOKIE_NAME)?.value === "1";
  if (!hasSession) {
    const url = request.nextUrl.clone();
    url.pathname = match.login;
    url.searchParams.set("next", `${pathname}${request.nextUrl.search}`);
    return NextResponse.redirect(url);
  }

  const role = decodeURIComponent(request.cookies.get(ROLE_COOKIE_NAME)?.value || "");

  if (match.prefix === "/app") {
    if (role && !["owner", "cashier"].includes(role)) {
      const url = request.nextUrl.clone();
      url.pathname = "/app/login";
      url.search = "error=role";
      return NextResponse.redirect(url);
    }
    return NextResponse.next();
  }

  if (match.prefix === "/tenant-dashboard" && role === "cashier") {
    const cashierAllowed =
      pathname.startsWith("/tenant-dashboard/orders") ||
      pathname.startsWith("/tenant-dashboard/account");
    if (!cashierAllowed) {
      const url = request.nextUrl.clone();
      url.pathname = "/tenant-dashboard/orders";
      url.search = "";
      return NextResponse.redirect(url);
    }
    return NextResponse.next();
  }

  if (match.roles?.length && role && !match.roles.includes(role)) {
    const url = request.nextUrl.clone();
    if (role === "mall_owner") url.pathname = "/mall-dashboard";
    else if (role === "sales_manager") url.pathname = "/sales";
    else if (role === "sales_rep") url.pathname = "/rep";
    else if (role === "reseller") url.pathname = "/reseller";
    else if (role === "platform_admin") url.pathname = "/admin";
    else url.pathname = "/dashboard";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/",
    "/app",
    "/app/:path*",
    "/auth/:path*",
    "/pricing",
    "/contact",
    "/contact-us",
    "/templates",
    "/cookies",
    "/privacy",
    "/terms",
    "/data-processing",
    "/dashboard",
    "/dashboard/:path*",
    "/sales/:path*",
    "/rep/:path*",
    "/reseller/:path*",
    "/admin/:path*",
    "/mall-dashboard/:path*",
    "/tenant-dashboard/:path*",
  ],
};
