import { NextResponse } from "next/server";
import { ROLE_COOKIE_NAME, SESSION_COOKIE_NAME } from "./lib/authCookie";

const PROTECTED_PREFIXES = [
  { prefix: "/dashboard", login: "/auth/login", roles: ["owner", "cashier", "platform_admin", "sales_rep", "sales_manager"] },
  { prefix: "/sales", login: "/auth/login", roles: ["sales_manager", "platform_admin"] },
  { prefix: "/rep", login: "/auth/login", roles: ["sales_rep", "platform_admin"] },
  { prefix: "/reseller", login: "/auth/reseller-login", roles: ["reseller", "platform_admin"] },
  { prefix: "/admin", login: "/auth/admin-login", roles: ["platform_admin"] },
  { prefix: "/mall-dashboard", login: "/auth/login", roles: ["mall_owner", "platform_admin"] },
  { prefix: "/tenant-dashboard", login: "/auth/login", roles: ["owner", "platform_admin"] },
];

function isProtectedPath(pathname) {
  return PROTECTED_PREFIXES.find(
    ({ prefix }) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

export function middleware(request) {
  const { pathname } = request.nextUrl;
  const match = isProtectedPath(pathname);
  if (!match) return NextResponse.next();

  const hasSession = request.cookies.get(SESSION_COOKIE_NAME)?.value === "1";
  if (!hasSession) {
    const url = request.nextUrl.clone();
    url.pathname = match.login;
    url.searchParams.set("next", `${pathname}${request.nextUrl.search}`);
    return NextResponse.redirect(url);
  }

  const role = decodeURIComponent(request.cookies.get(ROLE_COOKIE_NAME)?.value || "");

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
    "/dashboard/:path*",
    "/sales/:path*",
    "/rep/:path*",
    "/reseller/:path*",
    "/admin/:path*",
    "/mall-dashboard/:path*",
    "/tenant-dashboard/:path*",
  ],
};
