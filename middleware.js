import { NextResponse } from "next/server";
import { SESSION_COOKIE_NAME } from "./lib/authCookie";

const PROTECTED_PREFIXES = [
  { prefix: "/dashboard", login: "/auth/login" },
  { prefix: "/sales", login: "/auth/login" },
  { prefix: "/rep", login: "/auth/login" },
  { prefix: "/admin", login: "/auth/admin-login" },
  { prefix: "/mall-dashboard", login: "/auth/login" },
  { prefix: "/tenant-dashboard", login: "/auth/login" },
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
  if (hasSession) return NextResponse.next();

  const url = request.nextUrl.clone();
  url.pathname = match.login;
  url.searchParams.set("next", `${pathname}${request.nextUrl.search}`);
  return NextResponse.redirect(url);
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/sales/:path*",
    "/rep/:path*",
    "/admin/:path*",
    "/mall-dashboard/:path*",
    "/tenant-dashboard/:path*",
  ],
};
