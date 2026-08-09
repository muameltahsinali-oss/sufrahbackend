"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AppEnvProvider, useAppEnv } from "../../lib/appEnv";
import { isAuthenticated } from "../../lib/auth";
import { getAuthUser } from "../../lib/authSession";
import { attachAndroidBackHandler } from "../../lib/native/backButton";
import { applyNativeChrome } from "../../lib/native/chrome";
import { getOnlineStatus, subscribeConnectivity } from "../../lib/native/connectivity";
import { checkAndReloadIfStale } from "../../lib/native/webUpdate";
import { registerDeviceSession } from "../../lib/native/deviceRegistration";
import { isRestaurantAppRole, restaurantAppHomeForRole } from "../../lib/native/restaurantAppAuth";
import { hideNativeSplash } from "../../lib/native/splash";
import { initPushNotifications } from "../../lib/native/pushNotifications";
import { useMenuContext } from "../../store/menuContext";
import RestaurantAppBottomNav from "./RestaurantAppBottomNav";
import RestaurantAppOffline from "./RestaurantAppOffline";
import RestaurantAppSplash from "./RestaurantAppSplash";

const PUBLIC_APP_PATHS = new Set(["/app/login", "/app/offline"]);

function isInsideAppPath(pathname) {
  return pathname === "/app" || String(pathname || "").startsWith("/app/");
}

function RestaurantAppShellInner({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const { ready, isNative } = useAppEnv();
  const hydrate = useMenuContext((s) => s.hydrate);
  const activeMenu = useMenuContext((s) => s.activeMenu);
  const [booting, setBooting] = useState(true);
  const [online, setOnline] = useState(true);
  const [user, setUser] = useState(null);
  const [toast, setToast] = useState("");

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  // Seal: never leave /app while this shell is mounted (blocks landing/dashboard escapes).
  useEffect(() => {
    if (!ready) return;
    if (!isInsideAppPath(pathname)) {
      router.replace("/app");
    }
  }, [ready, pathname, router]);

  useEffect(() => {
    if (!isNative) return undefined;
    applyNativeChrome().catch(() => {});
    return undefined;
  }, [isNative]);

  useEffect(() => {
    // Always clear native splash — even if boot/auth fails — so APK never sticks on icon.
    const hard = window.setTimeout(() => {
      hideNativeSplash().catch(() => {});
    }, 4000);
    if (!ready || booting) {
      return () => window.clearTimeout(hard);
    }
    const t = window.setTimeout(() => {
      hideNativeSplash().catch(() => {});
    }, 120);
    return () => {
      window.clearTimeout(t);
      window.clearTimeout(hard);
    };
  }, [ready, booting]);

  useEffect(() => {
    setOnline(getOnlineStatus());
    return subscribeConnectivity({
      onOnline: () => setOnline(true),
      onOffline: () => setOnline(false),
    });
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!ready) return;
      const authed = isAuthenticated();
      const authUser = getAuthUser();
      if (!cancelled) setUser(authUser || null);

      if (!PUBLIC_APP_PATHS.has(pathname) && !authed) {
        router.replace(`/app/login?next=${encodeURIComponent(pathname || "/app/home")}`);
        if (!cancelled) setBooting(false);
        return;
      }

      if (authed && authUser && !isRestaurantAppRole(authUser.role)) {
        router.replace("/app/login?error=role");
        if (!cancelled) setBooting(false);
        return;
      }

      if (authed && authUser && pathname === "/app/login") {
        router.replace(restaurantAppHomeForRole(authUser.role));
      }

      if (authed) {
        registerDeviceSession({ restaurantId: activeMenu?.id || null }).catch(() => {});
      }

      if (!cancelled) setBooting(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [ready, pathname, router, activeMenu?.id]);

  useEffect(() => {
    if (!isNative) return undefined;
    return attachAndroidBackHandler({
      pathname,
      onToast: (msg) => {
        setToast(msg);
        window.setTimeout(() => setToast(""), 1800);
      },
    });
  }, [isNative, pathname]);

  useEffect(() => {
    if (!isNative || !user) return undefined;
    let cleanup = () => {};
    initPushNotifications({
      restaurantId: activeMenu?.id || null,
      onNotification: () => {
        setToast("طلب جديد");
        window.setTimeout(() => setToast(""), 2500);
      },
    }).then((fn) => {
      cleanup = typeof fn === "function" ? fn : () => {};
    });
    return () => cleanup();
  }, [isNative, user, activeMenu?.id]);

  useEffect(() => {
    let cleanup;
    checkAndReloadIfStale().then((c) => {
      cleanup = c;
    });
    return () => {
      if (typeof cleanup === "function") cleanup();
    };
  }, []);

  const showNav =
    !booting &&
    online &&
    user &&
    isRestaurantAppRole(user.role) &&
    !PUBLIC_APP_PATHS.has(pathname) &&
    pathname !== "/app/select-menu";

  if (!ready || booting) {
    return <RestaurantAppSplash />;
  }

  if (!online && pathname !== "/app/offline") {
    return (
      <RestaurantAppOffline
        onRetry={() => {
          if (getOnlineStatus()) {
            setOnline(true);
            window.location.reload();
          }
        }}
      />
    );
  }

  return (
    <div
      className="min-h-dvh bg-zinc-50 text-zinc-900 antialiased"
      style={{
        paddingTop: "env(safe-area-inset-top)",
        paddingBottom: showNav ? "calc(4.75rem + env(safe-area-inset-bottom))" : "env(safe-area-inset-bottom)",
      }}
    >
      <header className="sticky top-0 z-30 border-b border-zinc-200/80 bg-white/95 px-4 py-3 backdrop-blur-md">
        <div className="mx-auto flex max-w-lg items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-brand">طاولة</p>
            <p className="truncate text-sm font-semibold text-zinc-800">
              {String(user?.role || "").toLowerCase() === "cashier" ? "لوحة الكاشير" : "إدارة المطعم"}
            </p>
          </div>
          {activeMenu?.id ? (
            <button
              type="button"
              className="shrink-0 rounded-full border border-zinc-200 px-3 py-1.5 text-xs font-semibold text-zinc-600 active:scale-[0.98]"
              onClick={() => router.push("/app/select-menu")}
            >
              {activeMenu?.name ? String(activeMenu.name).slice(0, 18) : "تبديل المطعم"}
            </button>
          ) : null}
        </div>
      </header>

      <main className="mx-auto w-full max-w-lg px-3 py-3">{children}</main>

      {showNav ? <RestaurantAppBottomNav role={user?.role} /> : null}

      {toast ? (
        <div className="fixed inset-x-0 bottom-24 z-50 flex justify-center px-4">
          <div className="rounded-full bg-zinc-900/90 px-4 py-2 text-xs font-semibold text-white shadow-lg">{toast}</div>
        </div>
      ) : null}
    </div>
  );
}

export default function RestaurantAppShell({ children }) {
  return (
    <AppEnvProvider forceAppSurface>
      <RestaurantAppShellInner>{children}</RestaurantAppShellInner>
    </AppEnvProvider>
  );
}
