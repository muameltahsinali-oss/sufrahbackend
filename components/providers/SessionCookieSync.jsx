"use client";

import { useEffect } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { isAuthenticated } from "../../lib/auth";
import { setSessionCookie } from "../../lib/authCookie";

/**
 * Keeps the middleware session cookie in sync with localStorage token.
 * If middleware sent the user to login but a token still exists, restore the cookie and continue.
 */
export default function SessionCookieSync() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    if (!isAuthenticated()) return;
    setSessionCookie();

    const onAuthGate =
      pathname === "/auth/login" ||
      pathname === "/auth/admin-login" ||
      pathname === "/auth/register";
    if (!onAuthGate) return;

    const next = searchParams.get("next");
    if (next && next.startsWith("/") && !next.startsWith("//")) {
      router.replace(next);
    }
  }, [pathname, router, searchParams]);

  return null;
}
