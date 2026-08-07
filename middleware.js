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

const APP_HOST_BLOCKED_PREFIXES = [
  "/admin",
  "/sales",
  "/rep",
  "/reseller",
  "/mall-dashboard",
  "/auth/admin-login",
  "/auth/reseller-login",
];

function isProtectedPath(pathname) {
  return PROTECTED_PREFIXES.find(
    ({ prefix }) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

export function middleware(request) {
  const { pathname } = request.nextUrl;
  const host = request.headers.get("host") || "";
  const onAppHost = isRestaurantAppHost(host);

  // Dedicated app hostname: keep users inside /app surface.
  if (onAppHost) {
    if (pathname === "/" || pathname === "") {
      const url = request.nextUrl.clone();
      url.pathname = "/app";
      return NextResponse.redirect(url);
    }
    if (APP_HOST_BLOCKED_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`))) {
      const url = request.nextUrl.clone();
      url.pathname = "/app";
      url.search = "";
      return NextResponse.redirect(url);
    }
    // Marketing / public browse → app shell
    if (
      !pathname.startsWith("/app") &&
      !pathname.startsWith("/api") &&
      !pathname.startsWith("/_next") &&
      pathname !== "/favicon.ico" &&
      !pathname.startsWith("/app/version.json")
    ) {
      // Allow asset paths under /public that apps need; block landing-like roots only.
      const marketingRoots = ["/", "/pricing", "/contact", "/templates"];
      if (marketingRoots.includes(pathname) || pathname.startsWith("/auth/")) {
        const url = request.nextUrl.clone();
        url.pathname = pathname.startsWith("/auth/") ? "/app/login" : "/app";
        return NextResponse.redirect(url);
      }
    }
  }

  // Public app auth pages
  if (pathname === "/app/login" || pathname.startsWith("/app/login?")) {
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

  // /app public login already returned; protect remaining /app/*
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
    "/templates",
    "/dashboard/:path*",
    "/sales/:path*",
    "/rep/:path*",
    "/reseller/:path*",
    "/admin/:path*",
    "/mall-dashboard/:path*",
    "/tenant-dashboard/:path*",
  ],
};
